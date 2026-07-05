import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';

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
  type: 'openai' | 'anthropic' | 'deepseek' | 'mimo' | 'mock';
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
    // 小米 MiMo (推荐，中文优化)
    if (process.env.MIMO_API_KEY) {
      this.providers.set('mimo', {
        id: 'mimo',
        name: '小米 MiMo',
        type: 'mimo',
        apiKey: process.env.MIMO_API_KEY,
        baseUrl: process.env.MIMO_BASE_URL || 'https://api.xiaomimimo.com/v1',
        models: ['mimo-v2.5-pro', 'mimo-v2.5-coding-plan', 'mimo-v2.5', 'mimo-v2-flash'],
      });
    }

    // OpenAI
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

    // Anthropic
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

    // DeepSeek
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
   * 获取所有可用 Provider
   */
  getAllProviders(): ProviderConfig[] {
    return Array.from(this.providers.values());
  }

  /**
   * 获取默认 Provider（优先 MiMo > DeepSeek > OpenAI > Mock）
   */
  getDefaultProvider(): ProviderConfig {
    const priority = ['mimo', 'deepseek', 'openai', 'anthropic', 'mock'];
    for (const id of priority) {
      const provider = this.providers.get(id);
      if (provider) return provider;
    }
    return this.providers.get('mock')!;
  }

  /**
   * 完整调用
   */
  async complete(
    providerId: string,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions
  ): Promise<string> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    const model = options?.model || provider.models?.[0] || 'default';
    this.logger.debug(`完整调用: provider=${providerId}, model=${model}`);

    if (provider.type === 'mock') {
      return '这是一条 Mock 响应。请配置 API Key 以使用真实 LLM。';
    }

    // 所有 OpenAI 兼容的 Provider 使用相同逻辑
    if (provider.type === 'mimo' || provider.type === 'openai' || provider.type === 'deepseek') {
      return this.callOpenAICompatible(provider, messages, options);
    }

    throw new Error(`Provider ${provider.type} 尚未实现`);
  }

  /**
   * 流式调用
   */
  async *stream(
    providerId: string,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions
  ): AsyncGenerator<StreamChunk> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    const model = options?.model || provider.models?.[0] || 'default';
    this.logger.debug(`流式调用: provider=${providerId}, model=${model}`);

    if (provider.type === 'mock') {
      yield { content: '这是', done: false };
      yield { content: '一条', done: false };
      yield { content: 'Mock', done: false };
      yield { content: '流式响应。', done: false };
      yield {
        content: '',
        done: true,
        usage: { promptTokens: 10, completionTokens: 4, totalTokens: 14 },
      };
      return;
    }

    // 所有 OpenAI 兼容的 Provider 使用相同逻辑
    if (provider.type === 'mimo' || provider.type === 'openai' || provider.type === 'deepseek') {
      yield* this.streamOpenAICompatible(provider, messages, options);
      return;
    }

    throw new Error(`Provider ${provider.type} 尚未实现`);
  }

  /**
   * 调用 OpenAI 兼容 API（完整模式）
   */
  private async callOpenAICompatible(
    provider: ProviderConfig,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions
  ): Promise<string> {
    const body: Record<string, unknown> = {
      model: options?.model || provider.models?.[0],
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      top_p: options?.topP ?? 1,
      stream: false,
    };

    if (options?.stop) {
      body.stop = options.stop;
    }

    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`${provider.name} API 错误 (${response.status}): ${error}`);
    }

    const data = (await response.json()) as Record<string, unknown>;
    const choices = data.choices as Array<Record<string, unknown>>;
    const message = choices[0]?.message as Record<string, unknown>;
    return (message?.content as string) || '';
  }

  /**
   * 调用 OpenAI 兼容 API（流式模式）
   */
  private async *streamOpenAICompatible(
    provider: ProviderConfig,
    messages: Array<{ role: string; content: string }>,
    options?: CompleteOptions
  ): AsyncGenerator<StreamChunk> {
    const body: Record<string, unknown> = {
      model: options?.model || provider.models?.[0],
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      stream: true,
    };

    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`${provider.name} API 错误 (${response.status}): ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('无法读取响应流');

    const decoder = new TextDecoder();
    let buffer = '';
    let totalTokens = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            yield {
              content: '',
              done: true,
              usage: { promptTokens: 0, completionTokens: totalTokens, totalTokens },
            };
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              totalTokens++;
              yield { content, done: false };
            }
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  }

  /**
   * 注册自定义 Provider
   */
  registerProvider(config: ProviderConfig): void {
    this.providers.set(config.id, config);
    this.logger.log(`注册自定义 Provider: ${config.name}`);
  }
}
