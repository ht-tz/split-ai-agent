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
 * 读取文件工具 —— 读取本地文件内容
 */
@Injectable()
export class ReadFileTool implements ToolDefinition {
  private readonly logger = new Logger(ReadFileTool.name);
  private readonly allowedExtensions = [
    '.txt', '.md', '.json', '.csv', '.ts', '.js',
    '.tsx', '.jsx', '.html', '.css', '.yaml', '.yml',
    '.xml', '.env', '.gitignore', '.dockerfile',
  ];
  private readonly maxFileSize = 5 * 1024 * 1024; // 5MB

  name = 'read_file';
  description = '读取本地文件内容，支持文本文件、代码文件、JSON、Markdown 等';
  parameters = {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: '文件路径（相对或绝对路径）',
      },
      encoding: {
        type: 'string',
        description: '文件编码，默认 utf-8',
        default: 'utf-8',
      },
      startLine: {
        type: 'number',
        description: '起始行号（从 1 开始）',
      },
      endLine: {
        type: 'number',
        description: '结束行号',
      },
    },
    required: ['path'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const filePath = params.path as string;
    const encoding = (params.encoding as BufferEncoding) || 'utf-8';
    const startLine = params.startLine as number | undefined;
    const endLine = params.endLine as number | undefined;

    if (!filePath) {
      throw new Error('缺少参数: path');
    }

    // 解析路径
    const resolvedPath = path.resolve(filePath);

    // 安全检查 —— 禁止访问敏感目录
    const blockedPaths = ['/etc/passwd', '/etc/shadow', '.env', 'node_modules'];
    if (blockedPaths.some((blocked) => resolvedPath.includes(blocked))) {
      throw new Error('不允许访问该文件');
    }

    // 检查文件扩展名
    const ext = path.extname(resolvedPath).toLowerCase();
    if (!this.allowedExtensions.includes(ext)) {
      throw new Error(`不支持的文件类型: ${ext}`);
    }

    // 检查文件是否存在
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`文件不存在: ${resolvedPath}`);
    }

    // 检查文件大小
    const stats = fs.statSync(resolvedPath);
    if (stats.size > this.maxFileSize) {
      throw new Error(`文件大小超过限制 (${this.maxFileSize / 1024 / 1024}MB)`);
    }

    try {
      let content = fs.readFileSync(resolvedPath, encoding);

      // 如果指定了行号范围，截取对应内容
      if (startLine !== undefined || endLine !== undefined) {
        const lines = content.split('\n');
        const start = (startLine || 1) - 1;
        const end = endLine || lines.length;
        content = lines.slice(start, end).join('\n');
      }

      return {
        path: resolvedPath,
        content,
        size: stats.size,
        modified: stats.mtime.toISOString(),
        lines: content.split('\n').length,
      };
    } catch (error: any) {
      throw new Error(`读取文件失败: ${error.message}`);
    }
  }
}
