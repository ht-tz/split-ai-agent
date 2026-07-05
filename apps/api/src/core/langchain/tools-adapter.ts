import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

export interface ToolCallRequest {
  toolName: string;
  arguments: Record<string, unknown>;
}

export interface ToolCallResult {
  toolName: string;
  result: unknown;
  error?: string;
  duration: number;
}

/**
 * 工具适配器 —— 管理和调用 Agent 可用的工具
 */
@Injectable()
export class ToolsAdapter {
  private readonly logger = new Logger(ToolsAdapter.name);
  private readonly tools: Map<string, ToolDefinition> = new Map();

  constructor(private prisma: PrismaService) {}

  /**
   * 注册工具
   */
  registerTool(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
    this.logger.debug(`注册工具: ${tool.name}`);
  }

  /**
   * 批量注册工具
   */
  registerTools(tools: ToolDefinition[]): void {
    for (const tool of tools) {
      this.registerTool(tool);
    }
  }

  /**
   * 获取工具定义
   */
  getTool(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  /**
   * 获取所有工具
   */
  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  /**
   * 获取工具列表（用于 LLM function calling）
   */
  getToolsForLLM(): Array<{
    type: string;
    function: { name: string; description: string; parameters: Record<string, unknown> };
  }> {
    return this.getAllTools().map((tool) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    }));
  }

  /**
   * 执行工具调用
   */
  async executeTool(request: ToolCallRequest): Promise<ToolCallResult> {
    const tool = this.tools.get(request.toolName);
    const startTime = Date.now();

    if (!tool) {
      return {
        toolName: request.toolName,
        result: null,
        error: `工具不存在: ${request.toolName}`,
        duration: Date.now() - startTime,
      };
    }

    try {
      this.logger.debug(`执行工具: ${request.toolName}`);

      const result = await tool.execute(request.arguments);

      // 记录工具调用日志
      await this.prisma.toolCallLog.create({
        data: {
          toolName: request.toolName,
          arguments: request.arguments as any,
          result: result as any,
          duration: Date.now() - startTime,
          success: true,
        },
      });

      return {
        toolName: request.toolName,
        result,
        duration: Date.now() - startTime,
      };
    } catch (error: any) {
      this.logger.error(`工具执行失败: ${request.toolName} - ${error.message}`);

      await this.prisma.toolCallLog.create({
        data: {
          toolName: request.toolName,
          arguments: request.arguments as any,
          error: error.message,
          duration: Date.now() - startTime,
          success: false,
        },
      });

      return {
        toolName: request.toolName,
        result: null,
        error: error.message,
        duration: Date.now() - startTime,
      };
    }
  }

  /**
   * 批量执行工具调用
   */
  async executeTools(requests: ToolCallRequest[]): Promise<ToolCallResult[]> {
    return Promise.all(requests.map((req) => this.executeTool(req)));
  }
}
