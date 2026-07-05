import { Injectable } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { RecordMetricDto } from './dto';

@Injectable()
export class PerformanceService {
  constructor(private prisma: PrismaService) {}

  async recordMetric(dto: RecordMetricDto) {
    return this.prisma.performanceMetric.create({
      data: {
        name: dto.name,
        value: dto.value,
        tags: dto.tags,
      },
    });
  }

  async getMetrics(name?: string, from?: string, to?: string) {
    const where: any = {};
    if (name) {
      where.name = name;
    }
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }

    return this.prisma.performanceMetric.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getSummary(name?: string) {
    const where: any = {};
    if (name) {
      where.name = name;
    }

    const metrics = await this.prisma.performanceMetric.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    // 按名称分组统计
    const grouped = metrics.reduce(
      (acc, m) => {
        if (!acc[m.name]) {
          acc[m.name] = { count: 0, sum: 0, min: Infinity, max: -Infinity };
        }
        acc[m.name].count++;
        acc[m.name].sum += m.value;
        acc[m.name].min = Math.min(acc[m.name].min, m.value);
        acc[m.name].max = Math.max(acc[m.name].max, m.value);
        return acc;
      },
      {} as Record<string, { count: number; sum: number; min: number; max: number }>
    );

    return Object.entries(grouped).map(([name, stats]) => ({
      name,
      count: stats.count,
      avg: stats.sum / stats.count,
      min: stats.min,
      max: stats.max,
    }));
  }
}
