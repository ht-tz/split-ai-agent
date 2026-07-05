import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Document {
  pageContent: string;
  metadata: Record<string, unknown>;
}

export interface LoaderOptions {
  encoding?: BufferEncoding;
  maxFileSize?: number;
  chunkSize?: number;
  chunkOverlap?: number;
}

/**
 * 文档加载器服务 —— 支持多种格式文档的加载和分块
 */
@Injectable()
export class DocumentLoaders {
  private readonly logger = new Logger(DocumentLoaders.name);
  private readonly defaultOptions: LoaderOptions = {
    encoding: 'utf-8',
    maxFileSize: 10 * 1024 * 1024, // 10MB
    chunkSize: 1000,
    chunkOverlap: 200,
  };

  /**
   * 从文件路径加载文档
   */
  async loadFromFile(filePath: string, options?: LoaderOptions): Promise<Document[]> {
    const opts = { ...this.defaultOptions, ...options };
    const ext = path.extname(filePath).toLowerCase();

    this.logger.debug(`加载文件: ${filePath} (${ext})`);

    if (!fs.existsSync(filePath)) {
      throw new Error(`文件不存在: ${filePath}`);
    }

    const stats = fs.statSync(filePath);
    if (opts.maxFileSize && stats.size > opts.maxFileSize) {
      throw new Error(`文件大小超过限制: ${stats.size} > ${opts.maxFileSize}`);
    }

    switch (ext) {
      case '.txt':
      case '.md':
        return this.loadText(filePath, opts);
      case '.json':
        return this.loadJson(filePath, opts);
      case '.csv':
        return this.loadCsv(filePath, opts);
      default:
        return this.loadText(filePath, opts);
    }
  }

  /**
   * 从文本字符串加载文档
   */
  loadFromText(text: string, metadata?: Record<string, unknown>): Document[] {
    return this.splitText(text, this.defaultOptions.chunkSize!, this.defaultOptions.chunkOverlap!, metadata);
  }

  /**
   * 加载纯文本文件
   */
  private async loadText(filePath: string, options: LoaderOptions): Promise<Document[]> {
    const content = fs.readFileSync(filePath, options.encoding!);
    const metadata = { source: filePath, type: 'text' };
    return this.splitText(content, options.chunkSize!, options.chunkOverlap!, metadata);
  }

  /**
   * 加载 JSON 文件
   */
  private async loadJson(filePath: string, options: LoaderOptions): Promise<Document[]> {
    const content = fs.readFileSync(filePath, options.encoding!);
    const json = JSON.parse(content);
    const text = typeof json === 'string' ? json : JSON.stringify(json, null, 2);
    const metadata = { source: filePath, type: 'json' };
    return this.splitText(text, options.chunkSize!, options.chunkOverlap!, metadata);
  }

  /**
   * 加载 CSV 文件
   */
  private async loadCsv(filePath: string, options: LoaderOptions): Promise<Document[]> {
    const content = fs.readFileSync(filePath, options.encoding!);
    const lines = content.split('\n');
    const headers = lines[0].split(',').map((h) => h.trim());
    const metadata = { source: filePath, type: 'csv', headers };

    const rows = lines.slice(1).filter((line) => line.trim());
    const text = rows.map((row, idx) => `Row ${idx + 1}: ${row}`).join('\n');
    return this.splitText(text, options.chunkSize!, options.chunkOverlap!, metadata);
  }

  /**
   * 文本分块
   */
  private splitText(
    text: string,
    chunkSize: number,
    chunkOverlap: number,
    metadata: Record<string, unknown> = {},
  ): Document[] {
    const documents: Document[] = [];
    const totalLength = text.length;
    let start = 0;

    while (start < totalLength) {
      const end = Math.min(start + chunkSize, totalLength);
      const chunk = text.slice(start, end);

      documents.push({
        pageContent: chunk,
        metadata: { ...metadata, chunkIndex: documents.length },
      });

      start += chunkSize - chunkOverlap;
    }

    return documents;
  }
}
