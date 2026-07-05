import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { ExportService } from './export.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateExportDto } from './dto';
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
  async createExport(@CurrentUser('sub') userId: string, @Body() dto: CreateExportDto) {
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
    @Res() res: Response
  ) {
    const metadata = await this.exportService.download(userId, id);

    const content = this.exportService.getExportContent(id);
    if (!content) {
      throw new NotFoundException('导出内容不存在');
    }

    // 设置响应头
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(metadata.fileName || 'export')}"`
    );
    res.setHeader('Content-Length', metadata.fileSize || 0);

    // 发送内容
    res.send(content);
  }
}
