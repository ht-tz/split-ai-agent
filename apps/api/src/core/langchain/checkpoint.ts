import { Injectable, Logger } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../prisma/prisma.service';

export interface CheckpointData {
  graphId: string;
  threadId: string;
  state: Record<string, unknown>;
  step: number;
  metadata?: Record<string, unknown>;
}

/**
 * 检查点管理服务 —— 用于图执行状态的持久化和恢复
 */
@Injectable()
export class CheckpointService {
  private readonly logger = new Logger(CheckpointService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * 保存检查点
   */
  async save(data: CheckpointData): Promise<string> {
    this.logger.debug(
      `保存检查点: graph=${data.graphId}, thread=${data.threadId}, step=${data.step}`
    );

    const checkpoint = await this.prisma.checkpoint.create({
      data: {
        graphId: data.graphId,
        threadId: data.threadId,
        state: data.state as any,
        step: data.step,
        metadata: (data.metadata || {}) as any,
      },
    });

    return checkpoint.id;
  }

  /**
   * 获取最新检查点
   */
  async getLatest(graphId: string, threadId: string): Promise<CheckpointData | null> {
    const checkpoint = await this.prisma.checkpoint.findFirst({
      where: { graphId, threadId },
      orderBy: { step: 'desc' },
    });

    if (!checkpoint) return null;

    return {
      graphId: checkpoint.graphId,
      threadId: checkpoint.threadId,
      state: checkpoint.state as Record<string, unknown>,
      step: checkpoint.step,
      metadata: checkpoint.metadata as Record<string, unknown>,
    };
  }

  /**
   * 获取指定步骤的检查点
   */
  async getAtStep(graphId: string, threadId: string, step: number): Promise<CheckpointData | null> {
    const checkpoint = await this.prisma.checkpoint.findFirst({
      where: { graphId, threadId, step },
    });

    if (!checkpoint) return null;

    return {
      graphId: checkpoint.graphId,
      threadId: checkpoint.threadId,
      state: checkpoint.state as Record<string, unknown>,
      step: checkpoint.step,
      metadata: checkpoint.metadata as Record<string, unknown>,
    };
  }

  /**
   * 获取检查点历史
   */
  async getHistory(graphId: string, threadId: string) {
    return this.prisma.checkpoint.findMany({
      where: { graphId, threadId },
      orderBy: { step: 'asc' },
    });
  }

  /**
   * 删除线程的所有检查点
   */
  async deleteByThread(graphId: string, threadId: string) {
    const { count } = await this.prisma.checkpoint.deleteMany({
      where: { graphId, threadId },
    });

    this.logger.debug(`删除检查点: graph=${graphId}, thread=${threadId}, count=${count}`);
    return { deleted: count };
  }
}
