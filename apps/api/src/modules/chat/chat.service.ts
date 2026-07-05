import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateSessionDto, SendMessageDto } from './dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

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

  async sendMessage(userId: string, sessionId: string, dto: SendMessageDto) {
    await this.getSession(userId, sessionId);

    // 保存用户消息
    const userMessage = await this.prisma.message.create({
      data: {
        role: 'user',
        content: dto.content,
        sessionId,
      },
    });

    // TODO: 调用 AI 模型生成 SSE 流式响应
    // 返回 Observable 或 ReadableStream 实现 SSE

    return userMessage;
  }
}
