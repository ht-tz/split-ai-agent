import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { ExportService } from './export.service';
import type { CreateExportDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('export')
@Controller('export')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post()
  @ApiOperation({ summary: '创建导出任务' })
  async createExport(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateExportDto,
  ) {
    return this.exportService.createExport(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取导出历史' })
  async getExports(@CurrentUser('sub') userId: string) {
    return this.exportService.getExports(userId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: '下载导出文件' })
  async download(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ) {
    return this.exportService.download(userId, id);
  }
}
