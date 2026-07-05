import { Injectable, Logger } from '@nestjs/common';

export interface EmbeddingConfig {
  apiKey: string;
  baseUrl?: string;
  defaultModel?: string;
}

export interface EmbeddingRequest {
  input: string | string[];
  model?: string;
}

export interface EmbeddingResponse {
  embeddings: number[][];
  model: string;
  usage?: { promptTokens: number; totalTokens: number };
}

/**
 * OpenAI 兼容 Embedding Provider —— 支持所有兼容 OpenAI Embedding API 的服务
 */
@Injectable()
export class OpenAICompatibleEmbeddingProvider {
  private readonly logger = new Logger(OpenAICompatibleEmbeddingProvider.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly defaultModel: string;

  constructor(config?: EmbeddingConfig) {
    this.apiKey = config?.apiKey || process.env.OPENAI_API_KEY || '';
    this.baseUrl = config?.baseUrl || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    this.defaultModel = config?.defaultModel || 'text-embedding-3-small';
  }

  /**
   * 生成文本嵌入向量
   */
  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    const input = Array.isArray(request.input) ? request.input : [request.input];

    this.logger.debug(`生成嵌入: model=${request.model || this.defaultModel}, inputCount=${input.length}`);

    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model || this.defaultModel,
        input,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Embedding API 错误 (${response.status}): ${error}`);
    }

    const data = (await response.json()) as Record<string, unknown>;
    const result = data as any;

    return {
      embeddings: result.data.map((item: any) => item.embedding),
      model: result.model,
      usage: result.usage
        ? {
            promptTokens: result.usage.prompt_tokens,
            totalTokens: result.usage.total_tokens,
          }
        : undefined,
    };
  }

  /**
   * 计算两个向量之间的余弦相似度
   */
  static cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('向量维度不匹配');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 批量计算相似度
   */
  static findMostSimilar(
    queryEmbedding: number[],
    candidateEmbeddings: number[][],
    topK = 5,
  ): Array<{ index: number; score: number }> {
    const scores = candidateEmbeddings.map((candidate, index) => ({
      index,
      score: OpenAICompatibleEmbeddingProvider.cosineSimilarity(queryEmbedding, candidate),
    }));

    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, topK);
  }
}
