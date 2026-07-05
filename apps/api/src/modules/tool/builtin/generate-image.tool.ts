import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../../core/prisma/prisma.service';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 图片生成工具 —— 调用 OpenAI DALL-E API 生成图片
 */
@Injectable()
export class GenerateImageTool implements ToolDefinition {
  private readonly logger = new Logger(GenerateImageTool.name);

  name = 'generate_image';
  description = '图片生成工具，根据文字描述生成 AI 图片';
  parameters = {
    type: 'object',
    properties: {
      prompt: {
        type: 'string',
        description: '图片描述文本',
      },
      size: {
        type: 'string',
        description: '图片尺寸',
        enum: ['1024x1024', '1792x1024', '1024x1792'],
        default: '1024x1024',
      },
      style: {
        type: 'string',
        description: '图片风格，如 "vivid"（生动）或 "natural"（自然）',
        enum: ['vivid', 'natural'],
        default: 'vivid',
      },
      quality: {
        type: 'string',
        description: '图片质量',
        enum: ['standard', 'hd'],
        default: 'standard',
      },
    },
    required: ['prompt'],
  };

  constructor(private prisma: PrismaService) {}

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const {
      prompt,
      size = '1024x1024',
      style = 'vivid',
      quality = 'standard',
    } = params as {
      prompt: string;
      size?: string;
      style?: string;
      quality?: string;
    };

    if (!prompt) {
      throw new Error('缺少参数: prompt');
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY 环境变量未配置');
    }

    this.logger.log(`生成图片: prompt="${prompt.substring(0, 50)}..."`);

    try {
      const response = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt,
          n: 1,
          size,
          style,
          quality,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`DALL-E API 返回错误 (${response.status}): ${errorBody}`);
      }

      const data = await response.json();
      const imageData = data.data[0];

      const result = {
        url: imageData.url,
        revisedPrompt: imageData.revised_prompt,
        size,
        style,
        quality,
      };

      // 记录生成日志
      await this.prisma.imageGenerationLog.create({
        data: {
          prompt,
          model: 'dall-e-3',
          size,
          style,
          imageUrl: result.url,
          success: true,
        },
      });

      return result;
    } catch (error: any) {
      this.logger.error(`图片生成失败: ${error.message}`);

      await this.prisma.imageGenerationLog.create({
        data: {
          prompt,
          model: 'dall-e-3',
          size,
          style,
          error: error.message,
          success: false,
        },
      });

      throw new Error(`图片生成失败: ${error.message}`);
    }
  }
}
