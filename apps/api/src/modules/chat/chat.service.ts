import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { LLMProviderService } from '../../core/llm/llm.service';
import type { CreateSessionDto, SendMessageDto } from './dto';

/**
 * AgentStep - SSE 流式事件类型
 */
export interface AgentStep {
  kind: 'text' | 'tool_call' | 'tool_result' | 'thinking' | 'error' | 'done';
  content?: string;
  data?: Record<string, unknown>;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private prisma: PrismaService,
    private llm: LLMProviderService
  ) {}

  async createSession(userId: string, dto: CreateSessionDto) {
    return this.prisma.session.create({
      data: {
        title: dto.title,
        userId,
        agentId: dto.agentId,
      },
    });
  }

  async getSessions(userId: string) {
    return this.prisma.session.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true } },
      },
    });
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (!session) {
      throw new NotFoundException('会话不存在');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('无权访问该会话');
    }

    return session;
  }

  async deleteSession(userId: string, sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.userId !== userId) {
      throw new NotFoundException('会话不存在');
    }

    await this.prisma.session.delete({ where: { id: sessionId } });
    return { message: '会话已删除' };
  }

  async getMessages(userId: string, sessionId: string) {
    await this.getSession(userId, sessionId);

    return this.prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * 发送消息并返回 SSE 流式响应（AsyncGenerator）
   */
  async *streamMessage(
    userId: string,
    sessionId: string,
    dto: SendMessageDto
  ): AsyncGenerator<AgentStep> {
    // 1. 验证会话权限
    const session = await this.getSession(userId, sessionId);

    // 2. 保存用户消息
    await this.prisma.message.create({
      data: {
        role: 'user',
        content: dto.content,
        sessionId,
        attachments: dto.attachments ? JSON.parse(JSON.stringify(dto.attachments)) : undefined,
        toolCalls: dto.toolCalls ? JSON.parse(JSON.stringify(dto.toolCalls)) : undefined,
      },
    });

    // 3. 获取历史消息用于上下文
    const history = await this.prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take: 50, // 限制上下文窗口
    });

    // 4. 构建 LLM 消息列表
    const messages: Array<{ role: string; content: string }> = [];

    // 如果关联了 Agent，注入系统提示词
    if (session.agentId) {
      const agent = await this.prisma.agent.findUnique({
        where: { id: session.agentId },
      });
      if (agent?.systemPrompt) {
        messages.push({ role: 'system', content: agent.systemPrompt });
      }
    }

    // 添加历史消息
    for (const msg of history) {
      messages.push({ role: msg.role, content: msg.content });
    }

    // 5. 调用 LLM 流式接口
    const defaultProvider = this.llm.getDefaultProvider();
    const providerId = dto.providerId || defaultProvider.id;
    const model = dto.model;

    let fullContent = '';

    try {
      // 发送 thinking 事件
      yield { kind: 'thinking', content: '正在思考...' };

      const stream = this.llm.stream(providerId, messages, { model });

      for await (const chunk of stream) {
        if (chunk.done) {
          // 流结束，发送 usage 信息
          yield {
            kind: 'done',
            content: '',
            data: {
              usage: chunk.usage,
            },
          };
          break;
        }

        fullContent += chunk.content;
        yield { kind: 'text', content: chunk.content };
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error(`LLM 调用失败: ${error.message}`, error.stack);
      yield {
        kind: 'error',
        content: error.message || 'AI 服务调用失败',
      };

      // 保存错误消息
      await this.prisma.message.create({
        data: {
          role: 'assistant',
          content: `[错误] ${error.message || 'AI 服务调用失败'}`,
          sessionId,
        },
      });
      return;
    }

    // 6. 保存助手消息
    if (fullContent) {
      await this.prisma.message.create({
        data: {
          role: 'assistant',
          content: fullContent,
          sessionId,
        },
      });
    }

    this.logger.debug(`消息流完成: session=${sessionId}, length=${fullContent.length}`);
  }

  /**
   * 非流式发送消息（兼容旧接口）
   */
  async sendMessage(userId: string, sessionId: string, dto: SendMessageDto) {
    this.logger.debug(`sendMessage 开始: session=${sessionId}`);
    const steps: AgentStep[] = [];

    for await (const step of this.streamMessage(userId, sessionId, dto)) {
      this.logger.debug(`收到 step: kind=${step.kind}, content=${step.content?.substring(0, 50)}`);
      steps.push(step);
    }

    this.logger.debug(`sendMessage 完成: steps=${steps.length}`);

    // 返回助手消息（从数据库获取最新）
    const messages = await this.prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      take: 2, // 获取最后两条（用户消息 + 助手消息）
    });

    this.logger.debug(`返回消息数: ${messages.length}`);

    return {
      steps,
      messages,
    };
  }
}
