import { Injectable, NotFoundException, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateExportDto } from './dto';

export interface ExportRecord {
  id: string;
  userId: string;
  type: string;
  format: string;
  status: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  createdAt: Date;
  completedAt?: Date;
}

@Injectable()
export class ExportService {
  private readonly logger = new Logger(ExportService.name);
  private exports: Map<string, ExportRecord> = new Map();

  constructor(private readonly prisma: PrismaService) {}

  async createExport(userId: string, dto: CreateExportDto) {
    const id = Date.now().toString(36);
    const record: ExportRecord = {
      id,
      userId,
      type: dto.type,
      format: dto.format,
      status: 'processing',
      createdAt: new Date(),
    };

    this.exports.set(id, record);

    // 异步执行导出
    this.executeExport(id, userId, dto).catch((err) => {
      this.logger.error(`导出失败: ${err.message}`);
      const exportRecord = this.exports.get(id);
      if (exportRecord) {
        exportRecord.status = 'failed';
      }
    });

    return record;
  }

  async getExports(userId: string) {
    return Array.from(this.exports.values()).filter((e) => e.userId === userId);
  }

  async download(userId: string, id: string) {
    const record = this.exports.get(id);
    if (!record || record.userId !== userId) {
      throw new NotFoundException('导出记录不存在');
    }

    if (record.status !== 'completed') {
      throw new NotFoundException('导出未完成');
    }

    return {
      fileName: record.fileName,
      fileSize: record.fileSize,
      fileUrl: record.fileUrl,
    };
  }

  private async executeExport(id: string, userId: string, dto: CreateExportDto) {
    let data: unknown;
    const filters = dto.filters as Record<string, string> | undefined;

    // 根据类型获取数据
    switch (dto.type) {
      case 'conversations':
        data = await this.exportConversations(userId, filters);
        break;
      case 'knowledge':
        data = await this.exportKnowledge(userId, filters);
        break;
      case 'memories':
        data = await this.exportMemories(userId, filters);
        break;
      default:
        throw new Error(`不支持的导出类型: ${dto.type}`);
    }

    // 格式化数据
    let content: string;
    let extension: string;

    switch (dto.format) {
      case 'json':
        content = JSON.stringify(data, null, 2);
        extension = 'json';
        break;
      case 'csv':
        content = this.convertToCSV(data as Record<string, unknown>[]);
        extension = 'csv';
        break;
      case 'markdown':
        content = this.convertToMarkdown(data as Record<string, unknown>[], dto.type);
        extension = 'md';
        break;
      default:
        throw new Error(`不支持的导出格式: ${dto.format}`);
    }

    // 更新记录
    const record = this.exports.get(id);
    if (record) {
      record.status = 'completed';
      record.fileName = `${dto.type}_${id}.${extension}`;
      record.fileSize = Buffer.byteLength(content, 'utf-8');
      record.fileUrl = `/api/export/${id}/download`;
      record.completedAt = new Date();
    }

    // 临时存储内容（生产环境应存储到文件系统或对象存储）
    this.exportContents.set(id, content);

    return record;
  }

  private exportContents: Map<string, string> = new Map();

  getExportContent(id: string): string | undefined {
    return this.exportContents.get(id);
  }

  private async exportConversations(userId: string, filters?: Record<string, string>) {
    const where: Record<string, unknown> = { userId };

    if (filters?.sessionId) {
      where.id = filters.sessionId;
    }

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters?.startDate) {
        (where.createdAt as Record<string, unknown>).gte = new Date(filters.startDate as string);
      }
      if (filters?.endDate) {
        (where.createdAt as Record<string, unknown>).lte = new Date(filters.endDate as string);
      }
    }

    const sessions = await this.prisma.session.findMany({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map((session) => ({
      id: session.id,
      title: session.title,
      createdAt: session.createdAt,
      messages: session.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        createdAt: msg.createdAt,
      })),
    }));
  }

  private async exportKnowledge(userId: string, filters?: Record<string, string>) {
    const where: Record<string, unknown> = { userId };

    if (filters?.baseId) {
      where.id = filters.baseId;
    }

    const bases = await this.prisma.knowledgeBase.findMany({
      where,
      include: {
        documents: {
          include: {
            chunks: true,
          },
        },
      },
    });

    return bases.map((base) => ({
      id: base.id,
      name: base.name,
      description: base.description,
      createdAt: base.createdAt,
      documents: base.documents.map((doc) => ({
        id: doc.id,
        name: doc.name,
        content: doc.content,
        chunks: doc.chunks.length,
        createdAt: doc.createdAt,
      })),
    }));
  }

  private async exportMemories(userId: string, filters?: Record<string, string>) {
    const where: Record<string, unknown> = { userId };

    if (filters?.type) {
      where.type = filters.type;
    }

    const memories = await this.prisma.memory.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return memories.map((memory) => ({
      id: memory.id,
      content: memory.content,
      kind: memory.kind,
      importance: memory.importance,
      createdAt: memory.createdAt,
    }));
  }

  private convertToCSV(data: Record<string, unknown>[]): string {
    if (data.length === 0) return '';

    // 获取所有键
    const keys = Object.keys(data[0]);

    // 生成表头
    const header = keys.join(',');

    // 生成数据行
    const rows = data.map((item) =>
      keys
        .map((key) => {
          const value = item[key];
          if (value === null || value === undefined) return '';
          if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
          if (
            typeof value === 'string' &&
            (value.includes(',') || value.includes('"') || value.includes('\n'))
          ) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return String(value);
        })
        .join(',')
    );

    return [header, ...rows].join('\n');
  }

  private convertToMarkdown(data: Record<string, unknown>[], type: string): string {
    if (data.length === 0) return `# 导出数据\n\n无数据`;

    let markdown = `# ${this.getTypeName(type)}导出\n\n`;
    markdown += `导出时间: ${new Date().toLocaleString('zh-CN')}\n\n`;

    data.forEach((item, index) => {
      markdown += `## ${index + 1}. ${item.title || item.name || `记录 ${index + 1}`}\n\n`;

      Object.entries(item).forEach(([key, value]) => {
        if (key === 'id' || key === 'title' || key === 'name') return;

        if (Array.isArray(value)) {
          markdown += `### ${this.getFieldName(key)}\n\n`;
          value.forEach((subItem: unknown, subIndex: number) => {
            if (typeof subItem === 'object' && subItem !== null) {
              const obj = subItem as Record<string, unknown>;
              markdown += `${subIndex + 1}. `;
              Object.entries(obj).forEach(([subKey, subValue]) => {
                markdown += `**${this.getFieldName(subKey)}**: ${subValue} `;
              });
              markdown += '\n';
            } else {
              markdown += `${subIndex + 1}. ${subItem}\n`;
            }
          });
          markdown += '\n';
        } else if (typeof value === 'object' && value !== null) {
          markdown += `### ${this.getFieldName(key)}\n\n`;
          Object.entries(value as Record<string, unknown>).forEach(([subKey, subValue]) => {
            markdown += `- **${this.getFieldName(subKey)}**: ${subValue}\n`;
          });
          markdown += '\n';
        } else {
          markdown += `**${this.getFieldName(key)}**: ${value}\n\n`;
        }
      });

      markdown += '---\n\n';
    });

    return markdown;
  }

  private getTypeName(type: string): string {
    const names: Record<string, string> = {
      conversations: '对话',
      knowledge: '知识库',
      memories: '记忆',
    };
    return names[type] || type;
  }

  private getFieldName(key: string): string {
    const names: Record<string, string> = {
      createdAt: '创建时间',
      updatedAt: '更新时间',
      content: '内容',
      role: '角色',
      messages: '消息',
      documents: '文档',
      chunks: '分块数',
      description: '描述',
      type: '类型',
    };
    return names[key] || key;
  }
}
