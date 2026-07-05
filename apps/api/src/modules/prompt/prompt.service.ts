import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreatePromptDto, UpdatePromptDto } from './dto';

@Injectable()
export class PromptService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreatePromptDto) {
    return this.prisma.promptTemplate.create({
      data: {
        name: dto.name,
        description: dto.description,
        content: dto.content,
        variables: dto.variables || [],
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.promptTemplate.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const template = await this.prisma.promptTemplate.findUnique({
      where: { id },
      include: { versions: { orderBy: { version: 'desc' } } },
    });

    if (!template) {
      throw new NotFoundException('提示词模板不存在');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('无权访问该提示词模板');
    }

    return template;
  }

  async update(userId: string, id: string, dto: UpdatePromptDto) {
    const template = await this.findOne(userId, id);

    // 保存旧版本
    if (dto.content || dto.variables) {
      await this.prisma.promptVersion.create({
        data: {
          version: template.version,
          content: template.content,
          variables: template.variables,
          templateId: id,
        },
      });
    }

    return this.prisma.promptTemplate.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        content: dto.content,
        variables: dto.variables,
        version: { increment: dto.content || dto.variables ? 1 : 0 },
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.promptTemplate.delete({ where: { id } });
    return { message: '提示词模板已删除' };
  }

  async getVersions(userId: string, id: string) {
    await this.findOne(userId, id);

    return this.prisma.promptVersion.findMany({
      where: { templateId: id },
      orderBy: { version: 'desc' },
    });
  }
}
