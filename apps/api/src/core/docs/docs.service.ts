import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';

export interface APIDocEntry {
  path: string;
  method: string;
  summary: string;
  description?: string;
  tags?: string[];
  parameters?: Record<string, unknown>[];
  requestBody?: Record<string, unknown>;
  responses?: Record<string, unknown>;
}

/**
 * API 文档服务 —— 管理和生成 API 文档
 */
@Injectable()
export class DocsService {
  private readonly logger = new Logger(DocsService.name);
  private readonly docs: Map<string, APIDocEntry> = new Map();

  constructor(private prisma: PrismaService) {}

  /**
   * 注册 API 文档条目
   */
  register(entry: APIDocEntry): void {
    const key = `${entry.method.toUpperCase()}:${entry.path}`;
    this.docs.set(key, entry);
    this.logger.debug(`注册 API 文档: ${key}`);
  }

  /**
   * 批量注册
   */
  registerMany(entries: APIDocEntry[]): void {
    for (const entry of entries) {
      this.register(entry);
    }
  }

  /**
   * 获取所有文档
   */
  getAllDocs(): APIDocEntry[] {
    return Array.from(this.docs.values());
  }

  /**
   * 按标签获取文档
   */
  getDocsByTag(tag: string): APIDocEntry[] {
    return this.getAllDocs().filter((doc) => doc.tags?.includes(tag));
  }

  /**
   * 生成 OpenAPI 规范
   */
  generateOpenAPISpec(config?: {
    title?: string;
    version?: string;
    description?: string;
    serverUrl?: string;
  }): Record<string, unknown> {
    const paths: Record<string, unknown> = {};

    for (const doc of this.docs.values()) {
      const pathKey = doc.path;
      if (!paths[pathKey]) {
        paths[pathKey] = {};
      }

      (paths[pathKey] as Record<string, unknown>)[doc.method.toLowerCase()] = {
        summary: doc.summary,
        description: doc.description,
        tags: doc.tags,
        parameters: doc.parameters,
        requestBody: doc.requestBody,
        responses: doc.responses || {
          '200': { description: '成功' },
          '400': { description: '请求参数错误' },
          '401': { description: '未授权' },
          '500': { description: '服务器内部错误' },
        },
      };
    }

    return {
      openapi: '3.0.0',
      info: {
        title: config?.title || 'SplitAI Agent API',
        version: config?.version || '1.0.0',
        description: config?.description || 'SplitAI Agent API 文档',
      },
      servers: [{ url: config?.serverUrl || 'http://localhost:3000', description: '开发服务器' }],
      paths,
    };
  }

  /**
   * 保存文档到数据库
   */
  async saveDocsToDatabase(): Promise<void> {
    const docs = this.getAllDocs();
    const spec = this.generateOpenAPISpec();

    // 查找现有记录
    const existing = await this.prisma.apiDoc.findFirst({
      where: { version: 'latest' },
    });

    if (existing) {
      // 更新
      await this.prisma.apiDoc.update({
        where: { id: existing.id },
        data: {
          spec: spec as any,
        },
      });
    } else {
      // 创建
      await this.prisma.apiDoc.create({
        data: {
          path: '/api',
          method: 'GET',
          version: 'latest',
          spec: spec as any,
        },
      });
    }

    this.logger.log(`保存 API 文档: ${docs.length} 个端点`);
  }
}
