import { Injectable, Logger } from '@nestjs/common';

export interface MiMoConfig {
  apiKey: string;
  baseUrl?: string;
  defaultModel?: string;
}

export interface MiMoMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface MiMoCompletionRequest {
  model?: string;
  messages: MiMoMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stop?: string[];
  stream?: boolean;
}

/**
 * 小米 MiMo Provider 适配器
 *
 * MiMo API 兼容 OpenAI 格式，支持以下模型：
 * - mimo-v2.5-pro: 通用模型
 * - mimo-v2.5-coding-plan: 编程专用模型
 * - mimo-v2.5: 标准模型
 * - mimo-v2-flash: 快速模型
 */
@Injectable()
export class MiMoProvider {
  private readonly logger = new Logger(MiMoProvider.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly defaultModel: string;

  constructor(config?: MiMoConfig) {
    this.apiKey = config?.apiKey || process.env.MIMO_API_KEY || '';
    this.baseUrl = config?.baseUrl || process.env.MIMO_BASE_URL || 'https://api.xiaomimimo.com/v1';
    this.defaultModel = config?.defaultModel || 'mimo-v2.5-pro';
  }

  /**
   * 检查是否已配置
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }

  /**
   * 完整调用
   */
  async complete(request: MiMoCompletionRequest): Promise<Record<string, unknown>> {
    if (!this.isConfigured()) {
      throw new Error('MiMo API Key 未配置');
    }

    const model = request.model || this.defaultModel;
    this.logger.debug(`MiMo 调用: model=${model}`);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.max_tokens ?? 2048,
        top_p: request.top_p ?? 1,
        stop: request.stop,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MiMo API 错误 (${response.status}): ${error}`);
    }

    return response.json() as Promise<Record<string, unknown>>;
  }

  /**
   * 流式调用
   */
  async *stream(request: MiMoCompletionRequest): AsyncGenerator<string> {
    if (!this.isConfigured()) {
      throw new Error('MiMo API Key 未配置');
    }

    const model = request.model || this.defaultModel;
    this.logger.debug(`MiMo 流式调用: model=${model}`);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: request.messages,
        temperature: request.temperature ?? 0.7,
        max_tokens: request.max_tokens ?? 2048,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MiMo API 错误 (${response.status}): ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('无法读取响应流');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) yield content;
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  }

  /**
   * 生成嵌入向量（MiMo 可能不支持，需要回退到其他 provider）
   */
  async embed(_text: string): Promise<number[]> {
    // MiMo 暂不支持 embedding，抛出错误让调用方回退
    throw new Error('MiMo 不支持嵌入向量生成，请使用 OpenAI 或其他 provider');
  }
}
