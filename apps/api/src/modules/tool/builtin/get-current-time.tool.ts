import { Injectable } from '@nestjs/common';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 获取当前时间工具
 */
@Injectable()
export class GetCurrentTimeTool implements ToolDefinition {
  name = 'get_current_time';
  description = '获取当前时间，支持指定时区和格式';
  parameters = {
    type: 'object',
    properties: {
      timezone: {
        type: 'string',
        description: '时区，如 "Asia/Shanghai", "America/New_York", "UTC"',
        default: 'Asia/Shanghai',
      },
      format: {
        type: 'string',
        description: '输出格式，"iso"(ISO 8601), "locale"(本地化), "unix"(时间戳)',
        enum: ['iso', 'locale', 'unix'],
        default: 'locale',
      },
    },
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const timezone = (params.timezone as string) || 'Asia/Shanghai';
    const format = (params.format as string) || 'locale';
    const now = new Date();

    try {
      switch (format) {
        case 'iso':
          return {
            time: now.toISOString(),
            timezone,
            timestamp: now.getTime(),
          };

        case 'unix':
          return {
            timestamp: Math.floor(now.getTime() / 1000),
            timestampMs: now.getTime(),
            timezone,
          };

        case 'locale':
        default:
          return {
            time: now.toLocaleString('zh-CN', { timeZone: timezone }),
            date: now.toLocaleDateString('zh-CN', { timeZone: timezone }),
            timeOnly: now.toLocaleTimeString('zh-CN', { timeZone: timezone }),
            dayOfWeek: now.toLocaleDateString('zh-CN', { timeZone: timezone, weekday: 'long' }),
            timezone,
            timestamp: now.getTime(),
          };
      }
    } catch (error: any) {
      throw new Error(`获取时间失败: ${error.message}`);
    }
  }
}
