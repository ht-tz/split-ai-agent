import { Injectable, Logger } from '@nestjs/common';

export interface MockProviderConfig {
  delay?: number;
  responsePrefix?: string;
}

/**
 * Mock LLM Provider —— 用于开发和测试
 */
@Injectable()
export class MockProvider {
  private readonly logger = new Logger(MockProvider.name);
  private readonly delay: number;
  private readonly responsePrefix: string;

  constructor(config?: MockProviderConfig) {
    this.delay = config?.delay ?? 50;
    this.responsePrefix = config?.responsePrefix ?? '';
  }

  /**
   * 完整调用 —— 返回模拟响应
   */
  async complete(
    messages: Array<{ role: string; content: string }>,
    options?: { model?: string; temperature?: number; maxTokens?: number },
  ): Promise<Record<string, unknown>> {
    await this.simulateDelay();

    const lastMessage = messages[messages.length - 1];
    const response = `${this.responsePrefix}Mock response to: ${lastMessage?.content || 'empty'}`;

    return {
      id: `mock-${Date.now()}`,
      model: options?.model || 'mock-model',
      choices: [
        {
          index: 0,
          message: { role: 'assistant', content: response },
          finish_reason: 'stop',
        },
      ],
      usage: {
        prompt_tokens: this.estimateTokens(messages.map((m) => m.content).join(' ')),
        completion_tokens: this.estimateTokens(response),
        total_tokens: this.estimateTokens(messages.map((m) => m.content).join(' ') + response),
      },
    };
  }

  /**
   * 流式调用 —— 模拟流式输出
   */
  async *stream(
    messages: Array<{ role: string; content: string }>,
    _options?: { model?: string },
  ): AsyncGenerator<string> {
    const lastMessage = messages[messages.length - 1];
    const response = `${this.responsePrefix}Mock response to: ${lastMessage?.content || 'empty'}`;
    const words = response.split(' ');

    for (const word of words) {
      await this.simulateDelay();
      yield word + ' ';
    }
  }

  /**
   * 模拟延迟
   */
  private async simulateDelay(): Promise<void> {
    if (this.delay > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delay));
    }
  }

  /**
   * 估算 token 数量（简单估算）
   */
  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
