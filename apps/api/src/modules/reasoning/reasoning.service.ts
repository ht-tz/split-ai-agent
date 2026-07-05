import { Injectable, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateReasoningDto } from './dto';

@Injectable()
export class ReasoningService {
  constructor(private prisma: PrismaService) {}

  async createChain(userId: string, dto: CreateReasoningDto) {
    // 创建一个 AgentRun 作为推理链
    return this.prisma.agentRun.create({
      data: {
        agentId: dto.agentId,
        sessionId: dto.sessionId,
        status: 'RUNNING',
      },
    });
  }

  async getChain(userId: string, runId: string) {
    const run = await this.prisma.agentRun.findUnique({
      where: { id: runId },
      include: {
        steps: { orderBy: { createdAt: 'asc' } },
        toolCalls: true,
        agent: true,
      },
    });

    if (!run) {
      throw new NotFoundException('推理链不存在');
    }

    return run;
  }

  async getChains(userId: string) {
    return this.prisma.agentRun.findMany({
      where: { agent: { userId } },
      orderBy: { startedAt: 'desc' },
      include: { agent: { select: { name: true } } },
    });
  }
}
