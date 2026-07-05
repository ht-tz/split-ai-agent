import { Injectable, Logger } from '@nestjs/common';
import type { PrismaService } from '../../../core/prisma/prisma.service';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 图片生成工具 —— 调用 AI 图片生成 API 生成图片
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
        description: '图片尺寸，如 "1024x1024", "512x512"',
        enum: ['256x256', '512x512', '1024x1024'],
        default: '1024x1024',
      },
      style: {
        type: 'string',
        description: '图片风格，如 "realistic", "anime", "oil-painting"',
      },
      negativePrompt: {
        type: 'string',
        description: '不希望出现的内容描述',
      },
    },
    required: ['prompt'],
  };

  constructor(private prisma: PrismaService) {}

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const {
      prompt,
      size = '1024x1024',
      style,
    } = params as {
      prompt: string;
      size?: string;
      style?: string;
      negativePrompt?: string;
    };

    if (!prompt) {
      throw new Error('缺少参数: prompt');
    }

    this.logger.log(`生成图片: prompt="${prompt.substring(0, 50)}..."`);

    try {
      // TODO: 调用实际的图片生成 API (DALL-E, Stable Diffusion 等)
      // 这里返回占位结果
      const result = {
        imageUrl: `https://placeholder.example.com/image/${Date.now()}.png`,
        prompt,
        size,
        style: style || 'default',
        revisedPrompt: prompt,
      };

      // 记录生成日志
      await this.prisma.imageGenerationLog.create({
        data: {
          prompt,
          size: size as string,
          style: style as string,
          imageUrl: result.imageUrl,
          success: true,
        },
      });

      return result;
    } catch (error: any) {
      this.logger.error(`图片生成失败: ${error.message}`);

      await this.prisma.imageGenerationLog.create({
        data: {
          prompt,
          size: size as string,
          style: style as string,
          error: error.message,
          success: false,
        },
      });

      throw new Error(`图片生成失败: ${error.message}`);
    }
  }
}
