import { Injectable, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateToolDto, UpdateToolDto } from './dto';

@Injectable()
export class ToolService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateToolDto) {
    return this.prisma.tool.create({
      data: {
        name: dto.name,
        description: dto.description,
        parameters: dto.parameters,
        isBuiltin: dto.isBuiltin || false,
      },
    });
  }

  async findAll() {
    return this.prisma.tool.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const tool = await this.prisma.tool.findUnique({
      where: { id },
    });

    if (!tool) {
      throw new NotFoundException('工具不存在');
    }

    return tool;
  }

  async update(id: string, dto: UpdateToolDto) {
    await this.findOne(id);

    return this.prisma.tool.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        parameters: dto.parameters,
        enabled: dto.enabled,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.tool.delete({ where: { id } });
    return { message: '工具已删除' };
  }
}
