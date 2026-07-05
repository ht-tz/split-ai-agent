import { Injectable, Logger } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';

export interface StreamChunk {
  content: string;
  done: boolean;
  usage?: { promptTokens: number; completionTokens: number; totalTokens: number };
}

export interface CompleteOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stop?: string[];
  systemPrompt?: string;
}

export interface ProviderConfig {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'deepseek' | 'mock';
  apiKey?: string;
  baseUrl?: string;
  models?: string[];
}

/**
 * LLM 调用服务
 */
@Injectable()
export class LLMProviderService {
  private readonly logger = new Logger(LLMProviderService.name);
  private readonly providers: Map<string, ProviderConfig> = new Map();

  constructor(private prisma: PrismaService) {
    this.initializeProviders();
  }

  /**
   * 初始化 Provider
   */
  private async initializeProviders() {
    // 从环境变量或数据库加载 Provider 配置
    if (process.env.OPENAI_API_KEY) {
      this.providers.set('openai', {
        id: 'openai',
        name: 'OpenAI',
        type: 'openai',
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
      });
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.providers.set('anthropic', {
        id: 'anthropic',
        name: 'Anthropic',
        type: 'anthropic',
        apiKey: process.env.ANTHROPIC_API_KEY,
        baseUrl: process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com',
        models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229'],
      });
    }

    if (process.env.DEEPSEEK_API_KEY) {
      this.providers.set('deepseek', {
        id: 'deepseek',
        name: 'DeepSeek',
        type: 'deepseek',
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
        models: ['deepseek-chat', 'deepseek-coder'],
      });
    }

    // Mock Provider 始终可用
    this.providers.set('mock', {
      id: 'mock',
      name: 'Mock',
      type: 'mock',
      models: ['mock-model'],
    });

    this.logger.log(`已初始化 ${this.providers.size} 个 LLM Provider`);
  }

  /**
   * 获取 Provider
   */
  getProvider(providerId: string): ProviderConfig | undefined {
    return this.providers.get(providerId);
  }

  /**
   * 获取所有 Provider
   */
  getAllProviders(): ProviderConfig[] {
    return Array.from(this.providers.values());
  }

  /**
   * 完整调用
   */
  async complete(
    providerId: string,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions,
  ): Promise<string> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    this.logger.debug(`完整调用: provider=${providerId}, model=${options?.model}`);

    if (provider.type === 'mock') {
      return 'Mock response from LLM';
    }

    // TODO: 实际调用各 Provider API
    throw new Error(`Provider ${provider.type} 尚未实现`);
  }

  /**
   * 流式调用
   */
  async *stream(
    providerId: string,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions,
  ): AsyncGenerator<StreamChunk> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    this.logger.debug(`流式调用: provider=${providerId}, model=${options?.model}`);

    if (provider.type === 'mock') {
      const words = 'Mock streaming response from LLM'.split(' ');
      for (const word of words) {
        yield { content: word + ' ', done: false };
      }
      yield {
        content: '',
        done: true,
        usage: { promptTokens: 10, completionTokens: 8, totalTokens: 18 },
      };
      return;
    }

    // TODO: 实际调用各 Provider 流式 API
    throw new Error(`Provider ${provider.type} 尚未实现`);
  }

  /**
   * 注册自定义 Provider
   */
  registerProvider(config: ProviderConfig): void {
    this.providers.set(config.id, config);
    this.logger.log(`注册自定义 Provider: ${config.name}`);
  }
}
