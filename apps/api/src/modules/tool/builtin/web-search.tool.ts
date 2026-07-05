import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../../core/prisma/prisma.service';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

/**
 * 网页搜索工具 —— 调用 SerpAPI 进行网页搜索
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
      numResults: {
        type: 'number',
        description: '返回结果数量，默认 5',
        default: 5,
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
      numResults = 5,
      language = 'zh-CN',
      safeSearch = 'moderate',
    } = params as {
      query: string;
      numResults?: number;
      language?: string;
      safeSearch?: string;
    };

    if (!query) {
      throw new Error('缺少参数: query');
    }

    const apiKey = process.env.SERP_API_KEY;
    if (!apiKey) {
      throw new Error('SERP_API_KEY 环境变量未配置');
    }

    this.logger.log(`网页搜索: query="${query}", numResults=${numResults}`);

    try {
      const searchParams = new URLSearchParams({
        q: query,
        api_key: apiKey,
        num: String(numResults),
        hl: language,
        safe: safeSearch,
      });

      const response = await fetch(`https://serpapi.com/search?${searchParams.toString()}`);

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`SerpAPI 返回错误 (${response.status}): ${errorBody}`);
      }

      const data = await response.json();

      const results: SearchResult[] = (data.organic_results || []).map((r: any, index: number) => ({
        title: r.title || '',
        link: r.link || '',
        snippet: r.snippet || '',
        position: r.position || index + 1,
      }));

      const searchResult = {
        query,
        results,
        totalResults: results.length,
        searchInformation: data.search_information || {},
        language,
      };

      // 记录搜索日志
      await this.prisma.searchLog.create({
        data: {
          query,
          engine: 'serpapi',
          resultsCount: results.length,
          language,
          results: results as any,
          success: true,
        },
      });

      return searchResult;
    } catch (error: any) {
      this.logger.error(`网页搜索失败: ${error.message}`);

      await this.prisma.searchLog.create({
        data: {
          query,
          engine: 'serpapi',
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
