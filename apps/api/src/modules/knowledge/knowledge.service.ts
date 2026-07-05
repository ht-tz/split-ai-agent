import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { RAGService } from '../../core/langchain/rag';
import type { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto, CreateDocumentDto } from './dto';

@Injectable()
export class KnowledgeService {
  constructor(
    private prisma: PrismaService,
    private ragService: RAGService
  ) {}

  async createBase(userId: string, dto: CreateKnowledgeBaseDto) {
    return this.prisma.knowledgeBase.create({
      data: {
        name: dto.name,
        description: dto.description,
        userId,
      },
    });
  }

  async getBases(userId: string) {
    return this.prisma.knowledgeBase.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { documents: true } } },
    });
  }

  async getBase(userId: string, id: string) {
    const base = await this.prisma.knowledgeBase.findUnique({
      where: { id },
      include: { documents: true },
    });

    if (!base) {
      throw new NotFoundException('知识库不存在');
    }

    if (base.userId !== userId) {
      throw new ForbiddenException('无权访问该知识库');
    }

    return base;
  }

  async updateBase(userId: string, id: string, dto: UpdateKnowledgeBaseDto) {
    await this.getBase(userId, id);

    return this.prisma.knowledgeBase.update({
      where: { id },
      data: { name: dto.name, description: dto.description },
    });
  }

  async deleteBase(userId: string, id: string) {
    await this.getBase(userId, id);

    await this.prisma.knowledgeBase.delete({ where: { id } });
    return { message: '知识库已删除' };
  }

  async addDocument(userId: string, baseId: string, dto: CreateDocumentDto) {
    await this.getBase(userId, baseId);

    // 使用 RAG 服务添加文档（自动分块和生成嵌入）
    return this.ragService.addDocument(baseId, dto.content, {
      name: dto.name,
      ...dto.metadata,
    });
  }

  async getDocuments(userId: string, baseId: string) {
    await this.getBase(userId, baseId);

    return this.prisma.document.findMany({
      where: { knowledgeBaseId: baseId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 搜索知识库（向量相似度搜索）
   */
  async search(userId: string, baseId: string, query: string, topK = 5) {
    await this.getBase(userId, baseId);

    return this.ragService.retrieve(query, baseId, { topK });
  }
}
