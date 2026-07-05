import { Injectable, Logger, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { LLMProviderService } from '../../core/llm/llm.service';
import type { CreateChainDto } from './dto';

/**
 * 链配置接口
 */
export interface ChainConfig {
  id: string;
  name: string;
  model: string;
  provider: string;
  messages: Array<{ role: string; content: string }>;
  temperature?: number;
  maxTokens?: number;
  createdAt: Date;
}

/**
 * 链执行结果
 */
export interface ChainResult {
  chainId: string;
  input: Record<string, unknown>;
  output: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  duration: number;
}

/**
 * 流式事件
 */
export interface ChainStreamEvent {
  event: 'start' | 'chunk' | 'end' | 'error';
  data: string | Record<string, unknown>;
  timestamp: number;
}

/**
 * LangChain 服务 —— 负责链的创建和执行
 */
@Injectable()
export class LangchainService {
  private readonly logger = new Logger(LangchainService.name);
  private readonly chains: Map<string, ChainConfig> = new Map();

  constructor(private readonly llmService: LLMProviderService) {}

  /**
   * 创建 LangChain 链
   *
   * 根据配置创建一个可复用的链实例，支持指定模型、提示词模板等。
   */
  async createChain(dto: CreateChainDto): Promise<ChainConfig> {
    const id = `chain_${Date.now().toString(36)}`;

    const chain: ChainConfig = {
      id,
      name: dto.name,
      model: dto.model || 'gpt-4',
      provider: dto.provider || 'openai',
      messages: dto.messages || [{ role: 'system', content: 'You are a helpful assistant.' }],
      temperature: dto.temperature ?? 0.7,
      maxTokens: dto.maxTokens ?? 2048,
      createdAt: new Date(),
    };

    this.chains.set(id, chain);
    this.logger.log(`创建链: ${id} (${dto.name})`);

    return chain;
  }

  /**
   * 获取链列表
   */
  async getChains(): Promise<ChainConfig[]> {
    return Array.from(this.chains.values());
  }

  /**
   * 获取单个链
   */
  async getChain(chainId: string): Promise<ChainConfig> {
    const chain = this.chains.get(chainId);
    if (!chain) {
      throw new NotFoundException(`链不存在: ${chainId}`);
    }
    return chain;
  }

  /**
   * 运行链
   *
   * 使用链配置调用 LLM 并返回结果。
   */
  async runChain(chainId: string, input: Record<string, unknown>): Promise<ChainResult> {
    const chain = await this.getChain(chainId);
    const startTime = Date.now();

    this.logger.log(`运行链: ${chainId}`);

    try {
      // 构建消息列表，将输入变量替换到模板中
      const messages = this.resolveMessages(chain.messages, input);

      // 调用 LLM
      const output = await this.llmService.complete(chain.provider, messages, {
        model: chain.model,
        temperature: chain.temperature,
        maxTokens: chain.maxTokens,
      });

      const duration = Date.now() - startTime;

      return {
        chainId,
        input,
        output,
        duration,
      };
    } catch (error: any) {
      this.logger.error(`链执行失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 流式运行链
   *
   * 使用链配置调用 LLM 并以流式方式返回结果。
   */
  async *streamChain(
    chainId: string,
    input: Record<string, unknown>
  ): AsyncGenerator<ChainStreamEvent> {
    const chain = await this.getChain(chainId);

    this.logger.log(`流式运行链: ${chainId}`);

    yield {
      event: 'start',
      data: { chainId, input },
      timestamp: Date.now(),
    };

    try {
      // 构建消息列表
      const messages = this.resolveMessages(chain.messages, input);

      // 流式调用 LLM
      const stream = this.llmService.stream(chain.provider, messages, {
        model: chain.model,
        temperature: chain.temperature,
        maxTokens: chain.maxTokens,
      });

      for await (const chunk of stream) {
        yield {
          event: 'chunk',
          data: chunk.content,
          timestamp: Date.now(),
        };
      }

      yield {
        event: 'end',
        data: { chainId },
        timestamp: Date.now(),
      };
    } catch (error: any) {
      this.logger.error(`流式执行失败: ${error.message}`, error.stack);
      yield {
        event: 'error',
        data: { error: error.message },
        timestamp: Date.now(),
      };
    }
  }

  /**
   * 删除链
   */
  async deleteChain(chainId: string): Promise<boolean> {
    const exists = this.chains.has(chainId);
    if (exists) {
      this.chains.delete(chainId);
      this.logger.log(`删除链: ${chainId}`);
    }
    return exists;
  }

  /**
   * 解析消息模板
   *
   * 将消息中的 {{variable}} 替换为实际输入值。
   */
  private resolveMessages(
    messages: Array<{ role: string; content: string }>,
    input: Record<string, unknown>
  ): Array<{ role: string; content: string }> {
    return messages.map((msg) => ({
      role: msg.role,
      content: this.resolveTemplate(msg.content, input),
    }));
  }

  /**
   * 解析模板变量
   */
  private resolveTemplate(template: string, variables: Record<string, unknown>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      const value = variables[key];
      return value !== undefined ? String(value) : match;
    });
  }
}
