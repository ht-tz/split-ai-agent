import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateExperienceDto, UpdateExperienceDto } from './dto';

@Injectable()
export class ExperienceService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateExperienceDto) {
    return this.prisma.experience.create({
      data: {
        title: dto.title,
        content: dto.content,
        category: dto.category,
        tags: dto.tags || [],
        userId,
      },
    });
  }

  async findAll(userId: string, category?: string) {
    const where: any = { userId };
    if (category) {
      where.category = category;
    }

    return this.prisma.experience.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const experience = await this.prisma.experience.findUnique({
      where: { id },
    });

    if (!experience) {
      throw new NotFoundException('经验案例不存在');
    }

    if (experience.userId !== userId) {
      throw new ForbiddenException('无权访问该经验案例');
    }

    return experience;
  }

  async update(userId: string, id: string, dto: UpdateExperienceDto) {
    await this.findOne(userId, id);

    return this.prisma.experience.update({
      where: { id },
      data: {
        title: dto.title,
        content: dto.content,
        category: dto.category,
        tags: dto.tags,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.experience.delete({ where: { id } });
    return { message: '经验案例已删除' };
  }
}
