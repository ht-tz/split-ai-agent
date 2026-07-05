import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateMemoryDto, UpdateMemoryDto } from './dto';

@Injectable()
export class MemoryService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateMemoryDto) {
    return this.prisma.memory.create({
      data: {
        kind: dto.kind as any,
        content: dto.content,
        importance: dto.importance || 0.5,
        userId,
      },
    });
  }

  async findAll(userId: string, kind?: string) {
    const where: any = { userId };
    if (kind) {
      where.kind = kind;
    }

    return this.prisma.memory.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const memory = await this.prisma.memory.findUnique({
      where: { id },
      include: { chunks: true },
    });

    if (!memory) {
      throw new NotFoundException('记忆不存在');
    }

    if (memory.userId !== userId) {
      throw new ForbiddenException('无权访问该记忆');
    }

    return memory;
  }

  async update(userId: string, id: string, dto: UpdateMemoryDto) {
    await this.findOne(userId, id);

    return this.prisma.memory.update({
      where: { id },
      data: {
        content: dto.content,
        importance: dto.importance,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.memory.delete({ where: { id } });
    return { message: '记忆已删除' };
  }
}
