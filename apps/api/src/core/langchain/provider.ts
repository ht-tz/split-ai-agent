import { Injectable, Logger } from '@nestjs/common';

export interface LLMProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'deepseek' | 'mock';
  config: Record<string, unknown>;
}

export interface LLMCallOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stop?: string[];
  timeout?: number;
}

export interface LLMResponse {
  content: string;
  usage?: { promptTokens: number; completionTokens: number; totalTokens: number };
  model: string;
  finishReason?: string;
}

/**
 * LLM Provider 适配服务 —— 统一不同 LLM 的调用接口
 */
@Injectable()
export class ProviderAdapter {
  private readonly logger = new Logger(ProviderAdapter.name);
  private readonly providers: Map<string, LLMProvider> = new Map();

  /**
   * 注册 Provider
   */
  registerProvider(provider: LLMProvider): void {
    this.providers.set(provider.id, provider);
    this.logger.log(`注册 LLM Provider: ${provider.name} (${provider.type})`);
  }

  /**
   * 获取 Provider 配置
   */
  getProvider(providerId: string): LLMProvider | undefined {
    return this.providers.get(providerId);
  }

  /**
   * 获取所有已注册的 Provider
   */
  getAllProviders(): LLMProvider[] {
    return Array.from(this.providers.values());
  }

  /**
   * 构建 Provider 特定的请求格式
   */
  buildRequest(
    providerId: string,
    messages: Array<{ role: string; content: string }>,
    options?: LLMCallOptions,
  ): Record<string, unknown> {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    const baseRequest = {
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      top_p: options?.topP ?? 1,
      stop: options?.stop,
    };

    switch (provider.type) {
      case 'openai':
        return { ...baseRequest, model: options?.model || 'gpt-4' };
      case 'anthropic':
        return {
          ...baseRequest,
          model: options?.model || 'claude-3-sonnet-20240229',
          system: messages.find((m) => m.role === 'system')?.content,
          messages: messages.filter((m) => m.role !== 'system'),
        };
      case 'deepseek':
        return { ...baseRequest, model: options?.model || 'deepseek-chat' };
      case 'mock':
        return { ...baseRequest, model: 'mock-model' };
      default:
        return baseRequest;
    }
  }

  /**
   * 解析 Provider 响应
   */
  parseResponse(providerId: string, rawResponse: Record<string, unknown>): LLMResponse {
    const provider = this.providers.get(providerId);
    if (!provider) {
      throw new Error(`Provider 不存在: ${providerId}`);
    }

    switch (provider.type) {
      case 'openai':
      case 'deepseek':
        return {
          content: (rawResponse as any).choices?.[0]?.message?.content || '',
          usage: (rawResponse as any).usage,
          model: (rawResponse as any).model,
          finishReason: (rawResponse as any).choices?.[0]?.finish_reason,
        };
      case 'anthropic':
        return {
          content: (rawResponse as any).content?.[0]?.text || '',
          usage: (rawResponse as any).usage,
          model: (rawResponse as any).model,
          finishReason: (rawResponse as any).stop_reason,
        };
      case 'mock':
        return {
          content: 'Mock response',
          model: 'mock-model',
          finishReason: 'stop',
        };
      default:
        return {
          content: String(rawResponse),
          model: 'unknown',
        };
    }
  }
}
