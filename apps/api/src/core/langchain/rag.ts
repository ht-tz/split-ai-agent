import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { OpenAICompatibleEmbeddingProvider } from '../llm/providers/embedding/openai-compatible.provider';

export interface RAGOptions {
  topK?: number;
  scoreThreshold?: number;
  namespace?: string;
}

export interface RAGResult {
  content: string;
  score: number;
  metadata: Record<string, unknown>;
}

/**
 * RAG 检索增强生成服务
 */
@Injectable()
export class RAGService {
  private readonly logger = new Logger(RAGService.name);

  constructor(
    private prisma: PrismaService,
    private embeddingProvider: OpenAICompatibleEmbeddingProvider
  ) {}

  /**
   * 检索相关文档（向量相似度搜索）
   */
  async retrieve(
    query: string,
    knowledgeBaseId: string,
    options?: RAGOptions
  ): Promise<RAGResult[]> {
    const topK = options?.topK ?? 5;
    const threshold = options?.scoreThreshold ?? 0.5;

    this.logger.debug(`检索: query="${query}", kb="${knowledgeBaseId}", topK=${topK}`);

    // 生成查询向量
    const embeddingResponse = await this.embeddingProvider.embed({
      input: query,
    });
    const queryEmbedding = embeddingResponse.embeddings[0];

    // 使用 pgvector 进行向量相似度搜索
    const results = await this.prisma.$queryRaw`
      SELECT
        content,
        metadata,
        1 - (embedding <=> ${queryEmbedding}::vector) AS score
      FROM "DocumentChunk"
      WHERE "knowledgeBaseId" = ${knowledgeBaseId}
        AND embedding IS NOT NULL
      ORDER BY embedding <=> ${queryEmbedding}::vector
      LIMIT ${topK}
    `;

    // 过滤低于阈值的结果
    return (results as Array<{ content: string; metadata: Record<string, unknown>; score: number }>)
      .filter((r) => r.score >= threshold)
      .map((r) => ({
        content: r.content,
        score: r.score,
        metadata: r.metadata,
      }));
  }

  /**
   * 检索并格式化上下文
   */
  async retrieveAndFormat(
    query: string,
    knowledgeBaseId: string,
    options?: RAGOptions
  ): Promise<string> {
    const results = await this.retrieve(query, knowledgeBaseId, options);

    if (results.length === 0) {
      return '未找到相关上下文信息。';
    }

    return results
      .map((r, i) => `[${i + 1}] (相关度: ${r.score.toFixed(2)}) ${r.content}`)
      .join('\n\n');
  }

  /**
   * 添加文档到知识库
   */
  async addDocument(knowledgeBaseId: string, content: string, metadata?: Record<string, unknown>) {
    const chunks = this.splitIntoChunks(content);

    // 先创建文档记录
    const document = await this.prisma.document.create({
      data: {
        name: `doc_${Date.now()}`,
        content,
        metadata: (metadata || {}) as any,
        knowledgeBaseId,
      },
    });

    // 生成所有块的嵌入向量
    const embeddingResponse = await this.embeddingProvider.embed({
      input: chunks,
    });

    // 使用 raw SQL 创建文档块（因为 Prisma 不支持 Unsupported 类型直接插入）
    const created = await Promise.all(
      chunks.map(
        (chunk, index) =>
          this.prisma.$executeRaw`
          INSERT INTO "DocumentChunk" (id, content, embedding, metadata, "documentId", "knowledgeBaseId", "createdAt")
          VALUES (
            gen_random_uuid(),
            ${chunk},
            ${embeddingResponse.embeddings[index]}::vector,
            ${JSON.stringify(metadata || {})}::jsonb,
            ${document.id},
            ${knowledgeBaseId},
            NOW()
          )
        `
      )
    );

    this.logger.log(
      `添加文档: kb="${knowledgeBaseId}", document="${document.id}", chunks=${created.length}`
    );
    return { documentId: document.id, chunks: created.length };
  }

  /**
   * 文本分块
   */
  private splitIntoChunks(text: string, chunkSize = 1000, overlap = 200): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      chunks.push(text.slice(start, end));
      start += chunkSize - overlap;
    }

    return chunks;
  }
}
