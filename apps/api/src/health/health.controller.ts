import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../core/prisma/prisma.service';

interface HealthCheckResult {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  services: {
    database: ServiceStatus;
    redis?: ServiceStatus;
  };
}

interface ServiceStatus {
  status: 'up' | 'down';
  responseTime?: number;
  error?: string;
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: '健康检查' })
  async check(): Promise<HealthCheckResult> {
    const dbStatus = await this.checkDatabase();

    return {
      status: dbStatus.status === 'up' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      services: {
        database: dbStatus,
      },
    };
  }

  @Get('ready')
  @ApiOperation({ summary: '就绪检查' })
  async ready(): Promise<{ status: string }> {
    const dbStatus = await this.checkDatabase();

    if (dbStatus.status !== 'up') {
      throw new Error('Service not ready: database is down');
    }

    return { status: 'ready' };
  }

  @Get('live')
  @ApiOperation({ summary: '存活检查' })
  async live(): Promise<{ status: string }> {
    return { status: 'alive' };
  }

  private async checkDatabase(): Promise<ServiceStatus> {
    const startTime = Date.now();

    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'up',
        responseTime: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        status: 'down',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
