import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateAgentDto, UpdateAgentDto } from './dto';

@Injectable()
export class AgentService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateAgentDto) {
    return this.prisma.agent.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        description: dto.description,
        systemPrompt: dto.systemPrompt,
        avatar: dto.avatar,
        tags: dto.tags || [],
        config: dto.config,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.agent.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException('Agent 不存在');
    }

    if (agent.userId !== userId) {
      throw new ForbiddenException('无权访问该 Agent');
    }

    return agent;
  }

  async update(userId: string, id: string, dto: UpdateAgentDto) {
    await this.findOne(userId, id);

    return this.prisma.agent.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        systemPrompt: dto.systemPrompt,
        avatar: dto.avatar,
        tags: dto.tags,
        config: dto.config,
        published: dto.published,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.agent.delete({ where: { id } });
    return { message: 'Agent 已删除' };
  }
}
