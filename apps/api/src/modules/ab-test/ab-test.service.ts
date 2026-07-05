import { Injectable, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateAbTestDto, UpdateAbTestDto } from './dto';

@Injectable()
export class AbTestService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAbTestDto) {
    return this.prisma.aBTest.create({
      data: {
        name: dto.name,
        variants: dto.variants,
      },
    });
  }

  async findAll() {
    return this.prisma.aBTest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const test = await this.prisma.aBTest.findUnique({
      where: { id },
    });

    if (!test) {
      throw new NotFoundException('A/B 测试不存在');
    }

    return test;
  }

  async update(id: string, dto: UpdateAbTestDto) {
    await this.findOne(id);

    return this.prisma.aBTest.update({
      where: { id },
      data: {
        name: dto.name,
        variants: dto.variants,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.aBTest.delete({ where: { id } });
    return { message: 'A/B 测试已删除' };
  }
}
