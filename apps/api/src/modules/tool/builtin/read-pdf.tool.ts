import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 读取 PDF 工具 —— 提取 PDF 文件中的文本内容
 */
@Injectable()
export class ReadPdfTool implements ToolDefinition {
  private readonly logger = new Logger(ReadPdfTool.name);
  private readonly maxFileSize = 20 * 1024 * 1024; // 20MB

  name = 'read_pdf';
  description = '读取 PDF 文件并提取文本内容，支持指定页码范围';
  parameters = {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: 'PDF 文件路径',
      },
      startPage: {
        type: 'number',
        description: '起始页码（从 1 开始）',
      },
      endPage: {
        type: 'number',
        description: '结束页码',
      },
      maxPages: {
        type: 'number',
        description: '最大读取页数，默认 50',
        default: 50,
      },
    },
    required: ['path'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const filePath = params.path as string;
    const startPage = (params.startPage as number) || 1;
    const endPage = params.endPage as number | undefined;
    const maxPages = (params.maxPages as number) || 50;

    if (!filePath) {
      throw new Error('缺少参数: path');
    }

    const resolvedPath = path.resolve(filePath);

    // 检查文件是否存在
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`文件不存在: ${resolvedPath}`);
    }

    // 检查文件扩展名
    if (!resolvedPath.toLowerCase().endsWith('.pdf')) {
      throw new Error('文件不是 PDF 格式');
    }

    // 检查文件大小
    const stats = fs.statSync(resolvedPath);
    if (stats.size > this.maxFileSize) {
      throw new Error(`PDF 文件大小超过限制 (${this.maxFileSize / 1024 / 1024}MB)`);
    }

    this.logger.log(`读取 PDF: ${resolvedPath}`);

    try {
      // TODO: 使用 pdf-parse 或 pdfjs-dist 提取 PDF 文本
      // 这里返回占位结果
      const result = {
        path: resolvedPath,
        filename: path.basename(resolvedPath),
        size: stats.size,
        pages: 0, // TODO: 实际页数
        content: '', // TODO: 提取的文本内容
        metadata: {
          title: '',
          author: '',
          creationDate: '',
        },
        pageRange: {
          start: startPage,
          end: endPage || maxPages,
        },
      };

      return result;
    } catch (error: any) {
      this.logger.error(`读取 PDF 失败: ${error.message}`);
      throw new Error(`读取 PDF 失败: ${error.message}`);
    }
  }
}
