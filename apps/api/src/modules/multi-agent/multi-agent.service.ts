import { Injectable, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateTeamDto, RunTeamDto } from './dto';

@Injectable()
export class MultiAgentService {
  constructor(private prisma: PrismaService) {}

  async createTeam(dto: CreateTeamDto) {
    return this.prisma.maTeam.create({
      data: {
        name: dto.name,
        description: dto.description,
        config: dto.config,
      },
    });
  }

  async getTeams() {
    return this.prisma.maTeam.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { runs: true } } },
    });
  }

  async getTeam(id: string) {
    const team = await this.prisma.maTeam.findUnique({
      where: { id },
      include: { runs: { orderBy: { startedAt: 'desc' }, take: 10 } },
    });

    if (!team) {
      throw new NotFoundException('团队不存在');
    }

    return team;
  }

  async deleteTeam(id: string) {
    const team = await this.prisma.maTeam.findUnique({ where: { id } });
    if (!team) {
      throw new NotFoundException('团队不存在');
    }

    await this.prisma.maTeam.delete({ where: { id } });
    return { message: '团队已删除' };
  }

  async runTeam(teamId: string, dto: RunTeamDto) {
    const team = await this.prisma.maTeam.findUnique({ where: { id: teamId } });
    if (!team) {
      throw new NotFoundException('团队不存在');
    }

    // TODO: 实际执行多智能体协作逻辑
    return this.prisma.maRun.create({
      data: {
        teamId,
        input: dto.input,
        status: 'RUNNING',
      },
    });
  }

  async getRun(id: string) {
    const run = await this.prisma.maRun.findUnique({
      where: { id },
      include: { team: true },
    });

    if (!run) {
      throw new NotFoundException('运行记录不存在');
    }

    return run;
  }

  async getRunSteps(id: string) {
    const run = await this.prisma.maRun.findUnique({ where: { id } });
    if (!run) {
      throw new NotFoundException('运行记录不存在');
    }

    return this.prisma.maStep.findMany({
      where: { runId: id },
      orderBy: { createdAt: 'asc' },
    });
  }
}
