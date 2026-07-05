import { Injectable, Logger } from '@nestjs/common';
import type { PrismaService } from '../../../core/prisma/prisma.service';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  position: number;
}

/**
 * 网页搜索工具 —— 调用搜索引擎 API 进行网页搜索
 */
@Injectable()
export class WebSearchTool implements ToolDefinition {
  private readonly logger = new Logger(WebSearchTool.name);

  name = 'web_search';
  description = '网页搜索工具，搜索互联网上的信息并返回相关结果';
  parameters = {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: '搜索关键词',
      },
      maxResults: {
        type: 'number',
        description: '最大返回结果数，默认 10',
        default: 10,
      },
      language: {
        type: 'string',
        description: '搜索语言，如 "zh-CN", "en-US"',
        default: 'zh-CN',
      },
      safeSearch: {
        type: 'string',
        description: '安全搜索级别',
        enum: ['off', 'moderate', 'strict'],
        default: 'moderate',
      },
    },
    required: ['query'],
  };

  constructor(private prisma: PrismaService) {}

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const {
      query,
      maxResults = 10,
      language = 'zh-CN',
    } = params as {
      query: string;
      maxResults?: number;
      language?: string;
      safeSearch?: string;
    };

    if (!query) {
      throw new Error('缺少参数: query');
    }

    this.logger.log(`网页搜索: query="${query}", maxResults=${maxResults}`);

    try {
      // TODO: 调用实际的搜索 API (Google, Bing, SerpAPI 等)
      // 这里返回占位结果
      const results: SearchResult[] = [];

      // 记录搜索日志
      await this.prisma.searchLog.create({
        data: {
          query,
          resultsCount: results.length,
          language,
          success: true,
        },
      });

      return {
        query,
        results,
        totalResults: results.length,
        language,
      };
    } catch (error: any) {
      this.logger.error(`网页搜索失败: ${error.message}`);

      await this.prisma.searchLog.create({
        data: {
          query,
          resultsCount: 0,
          language,
          error: error.message,
          success: false,
        },
      });

      throw new Error(`网页搜索失败: ${error.message}`);
    }
  }
}
