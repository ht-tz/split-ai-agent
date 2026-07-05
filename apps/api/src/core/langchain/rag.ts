import { Injectable, Logger } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';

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

  constructor(private prisma: PrismaService) {}

  /**
   * 检索相关文档
   */
  async retrieve(
    query: string,
    knowledgeBaseId: string,
    options?: RAGOptions,
  ): Promise<RAGResult[]> {
    const topK = options?.topK ?? 5;
    const threshold = options?.scoreThreshold ?? 0.5;

    this.logger.debug(`检索: query="${query}", kb="${knowledgeBaseId}", topK=${topK}`);

    // 获取知识库中的文档块
    const chunks = await this.prisma.documentChunk.findMany({
      where: { knowledgeBaseId },
      take: topK * 2, // 取更多以便后续过滤
    });

    // TODO: 实际应该使用向量相似度搜索
    // 这里先使用简单的关键词匹配作为占位
    const results: RAGResult[] = [];

    for (const chunk of chunks) {
      const score = this.calculateRelevanceScore(query, chunk.content);
      if (score >= threshold) {
        results.push({
          content: chunk.content,
          score,
          metadata: chunk.metadata as Record<string, unknown>,
        });
      }
    }

    // 按分数排序并取 topK
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }

  /**
   * 检索并格式化上下文
   */
  async retrieveAndFormat(
    query: string,
    knowledgeBaseId: string,
    options?: RAGOptions,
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
  async addDocument(
    knowledgeBaseId: string,
    content: string,
    metadata?: Record<string, unknown>,
  ) {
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

    // 然后创建文档块并关联到文档
    const created = await Promise.all(
      chunks.map((chunk) =>
        this.prisma.documentChunk.create({
          data: {
            content: chunk,
            metadata: (metadata || {}) as any,
            document: { connect: { id: document.id } },
            knowledgeBaseId,
          },
        }),
      ),
    );

    this.logger.log(`添加文档: kb="${knowledgeBaseId}", document="${document.id}", chunks=${created.length}`);
    return { documentId: document.id, chunks: created.length };
  }

  /**
   * 计算相关性分数（简单关键词匹配，生产环境应替换为向量相似度）
   */
  private calculateRelevanceScore(query: string, content: string): number {
    const queryTerms = query.toLowerCase().split(/\s+/);
    const contentLower = content.toLowerCase();

    let matches = 0;
    for (const term of queryTerms) {
      if (contentLower.includes(term)) {
        matches++;
      }
    }

    return matches / queryTerms.length;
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
