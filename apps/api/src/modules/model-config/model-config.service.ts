import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateModelConfigDto, UpdateModelConfigDto } from './dto';

@Injectable()
export class ModelConfigService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateModelConfigDto) {
    // 如果设为激活，先取消其他激活配置
    if (dto.isActive) {
      await this.prisma.modelConfig.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false },
      });
    }

    return this.prisma.modelConfig.create({
      data: {
        name: dto.name,
        provider: dto.provider,
        model: dto.model,
        apiKey: dto.apiKey,
        baseUrl: dto.baseUrl,
        isActive: dto.isActive || false,
        config: dto.config,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.modelConfig.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const config = await this.prisma.modelConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('模型配置不存在');
    }

    if (config.userId !== userId) {
      throw new ForbiddenException('无权访问该模型配置');
    }

    return config;
  }

  async findActive(userId: string) {
    return this.prisma.modelConfig.findFirst({
      where: { userId, isActive: true },
    });
  }

  async update(userId: string, id: string, dto: UpdateModelConfigDto) {
    await this.findOne(userId, id);

    // 如果设为激活，先取消其他激活配置
    if (dto.isActive) {
      await this.prisma.modelConfig.updateMany({
        where: { userId, isActive: true, id: { not: id } },
        data: { isActive: false },
      });
    }

    return this.prisma.modelConfig.update({
      where: { id },
      data: {
        name: dto.name,
        provider: dto.provider,
        model: dto.model,
        apiKey: dto.apiKey,
        baseUrl: dto.baseUrl,
        isActive: dto.isActive,
        config: dto.config,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.modelConfig.delete({ where: { id } });
    return { message: '模型配置已删除' };
  }
}
