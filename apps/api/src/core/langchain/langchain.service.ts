import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';

export interface GraphExecutionResult {
  success: boolean;
  output: Record<string, unknown>;
  steps: Array<{ node: string; output: Record<string, unknown>; duration: number }>;
}

export interface StreamEvent {
  event: string;
  data: Record<string, unknown>;
  timestamp: number;
}

@Injectable()
export class LangChainService {
  private readonly logger = new Logger(LangChainService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * 执行 LangGraph 图
   */
  async executeGraph(
    graphId: string,
    input: Record<string, unknown>,
    config?: { recursionLimit?: number; runId?: string }
  ): Promise<GraphExecutionResult> {
    const startTime = Date.now();
    const steps: GraphExecutionResult['steps'] = [];

    this.logger.log(`执行图 ${graphId}，输入: ${JSON.stringify(input)}`);

    try {
      // 记录执行日志
      const execution = await this.prisma.graphExecution.create({
        data: {
          graphId,
          graphName: graphId,
          threadId: config?.runId || `thread_${Date.now()}`,
          input: input as any,
          status: 'running',
        },
      });

      // TODO: 实际调用 LangGraph 执行图
      const result: GraphExecutionResult = {
        success: true,
        output: {},
        steps,
      };

      await this.prisma.graphExecution.update({
        where: { id: execution.id },
        data: {
          status: 'completed',
          output: result.output as any,
          duration: Date.now() - startTime,
        },
      });

      return result;
    } catch (error: any) {
      this.logger.error(`图执行失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 流式执行图
   */
  async *streamGraph(
    graphId: string,
    input: Record<string, unknown>,
    _config?: { recursionLimit?: number }
  ): AsyncGenerator<StreamEvent> {
    this.logger.log(`流式执行图 ${graphId}`);

    yield {
      event: 'start',
      data: { graphId, input },
      timestamp: Date.now(),
    };

    try {
      // TODO: 实际调用 LangGraph 流式执行
      yield {
        event: 'end',
        data: { graphId, output: {} },
        timestamp: Date.now(),
      };
    } catch (error: any) {
      this.logger.error(`流式执行失败: ${error.message}`, error.stack);
      yield {
        event: 'error',
        data: { error: error.message },
        timestamp: Date.now(),
      };
    }
  }

  /**
   * 获取图配置
   */
  async getGraphConfig(graphId: string) {
    return this.prisma.graphConfig.findUnique({
      where: { id: graphId },
    });
  }

  /**
   * 保存图配置
   */
  async saveGraphConfig(data: {
    name: string;
    definition: Record<string, unknown>;
    description?: string;
  }) {
    return this.prisma.graphConfig.create({
      data: {
        name: data.name,
        definition: data.definition as any,
        config: {},
        description: data.description,
      },
    });
  }
}
