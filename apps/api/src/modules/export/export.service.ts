import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateExportDto } from './dto';

export interface ExportRecord {
  id: string;
  userId: string;
  type: string;
  format: string;
  status: string;
  fileUrl?: string;
  createdAt: Date;
}

@Injectable()
export class ExportService {
  private exports: Map<string, ExportRecord> = new Map();

  async createExport(userId: string, dto: CreateExportDto) {
    const id = Date.now().toString(36);
    const record: ExportRecord = {
      id,
      userId,
      type: dto.type,
      format: dto.format,
      status: 'processing',
      createdAt: new Date(),
    };

    // TODO: 实际执行导出逻辑
    record.status = 'completed';
    this.exports.set(id, record);
    return record;
  }

  async getExports(userId: string) {
    return Array.from(this.exports.values()).filter(
      (e) => e.userId === userId,
    );
  }

  async download(userId: string, id: string) {
    const record = this.exports.get(id);
    if (!record || record.userId !== userId) {
      throw new NotFoundException('导出记录不存在');
    }

    // TODO: 返回文件流
    return { message: '下载功能待实现', record };
  }
}
