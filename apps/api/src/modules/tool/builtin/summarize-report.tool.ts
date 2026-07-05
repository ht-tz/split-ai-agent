import { Injectable, Logger } from '@nestjs/common';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 生成报告工具 —— 将数据格式化为结构化报告
 */
@Injectable()
export class SummarizeReportTool implements ToolDefinition {
  private readonly logger = new Logger(SummarizeReportTool.name);

  name = 'summarize_report';
  description = '将数据和分析结果格式化为结构化报告，支持多种报告类型';
  parameters = {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        description: '报告标题',
      },
      data: {
        type: 'object',
        description: '报告数据内容',
      },
      type: {
        type: 'string',
        description: '报告类型',
        enum: ['summary', 'analysis', 'comparison', 'progress', 'custom'],
        default: 'summary',
      },
      format: {
        type: 'string',
        description: '输出格式',
        enum: ['markdown', 'text', 'html'],
        default: 'markdown',
      },
      sections: {
        type: 'array',
        description: '自定义章节列表',
        items: { type: 'string' },
      },
    },
    required: ['title', 'data'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const { title, data, type = 'summary', format = 'markdown', sections } = params as {
      title: string;
      data: Record<string, unknown>;
      type?: string;
      format?: string;
      sections?: string[];
    };

    if (!title || !data) {
      throw new Error('缺少参数: title 或 data');
    }

    this.logger.log(`生成报告: title="${title}", type=${type}`);

    try {
      const report = this.generateReport(title, data, type, sections);

      switch (format) {
        case 'html':
          return { report: this.toHtml(report), format: 'html' };
        case 'text':
          return { report: this.toText(report), format: 'text' };
        case 'markdown':
        default:
          return { report: this.toMarkdown(report), format: 'markdown' };
      }
    } catch (error: any) {
      throw new Error(`生成报告失败: ${error.message}`);
    }
  }

  private generateReport(
    title: string,
    data: Record<string, unknown>,
    type: string,
    sections?: string[],
  ): Record<string, unknown> {
    return {
      title,
      type,
      generatedAt: new Date().toISOString(),
      sections: sections || this.getDefaultSections(type),
      data,
      summary: this.extractSummary(data),
    };
  }

  private getDefaultSections(type: string): string[] {
    switch (type) {
      case 'summary':
        return ['概述', '关键数据', '结论'];
      case 'analysis':
        return ['背景', '数据分析', '发现', '建议'];
      case 'comparison':
        return ['对比项', '差异分析', '总结'];
      case 'progress':
        return ['目标', '当前进度', '完成情况', '下一步计划'];
      default:
        return ['内容'];
    }
  }

  private extractSummary(data: Record<string, unknown>): string {
    const keys = Object.keys(data);
    return `报告包含 ${keys.length} 个数据项: ${keys.join(', ')}`;
  }

  private toMarkdown(report: Record<string, unknown>): string {
    const { title, generatedAt, sections, summary, data } = report as any;
    let md = `# ${title}\n\n`;
    md += `> 生成时间: ${generatedAt}\n\n`;
    md += `## 摘要\n\n${summary}\n\n`;

    for (const section of sections) {
      md += `## ${section}\n\n`;
      md += `（详细内容待填充）\n\n`;
    }

    md += `## 附录：原始数据\n\n`;
    md += '```json\n' + JSON.stringify(data, null, 2) + '\n```\n';

    return md;
  }

  private toHtml(report: Record<string, unknown>): string {
    const { title, generatedAt, summary } = report as any;
    return `<html><head><title>${title}</title></head><body>
<h1>${title}</h1>
<p><em>生成时间: ${generatedAt}</em></p>
<h2>摘要</h2>
<p>${summary}</p>
</body></html>`;
  }

  private toText(report: Record<string, unknown>): string {
    const { title, generatedAt, summary } = report as any;
    return `${title}\n${'='.repeat(title.length)}\n生成时间: ${generatedAt}\n\n摘要:\n${summary}`;
  }
}
