import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PerformanceService } from './performance.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { RecordMetricDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('performance')
@Controller('performance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Post('metrics')
  @ApiOperation({ summary: '记录性能指标' })
  async recordMetric(@Body() dto: RecordMetricDto) {
    return this.performanceService.recordMetric(dto);
  }

  @Get('metrics')
  @ApiOperation({ summary: '获取性能指标列表' })
  async getMetrics(
    @Query('name') name?: string,
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    return this.performanceService.getMetrics(name, from, to);
  }

  @Get('summary')
  @ApiOperation({ summary: '获取性能摘要' })
  async getSummary(@Query('name') name?: string) {
    return this.performanceService.getSummary(name);
  }
}
