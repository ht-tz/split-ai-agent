import { IsString, IsOptional, IsObject, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExportFiltersDto {
  @ApiProperty({ description: '会话 ID', required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ description: '知识库 ID', required: false })
  @IsOptional()
  @IsString()
  baseId?: string;

  @ApiProperty({ description: '记忆类型', required: false })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;
}

export class CreateExportDto {
  @ApiProperty({
    description: '导出类型',
    example: 'conversations',
    enum: ['conversations', 'knowledge', 'memories'],
  })
  @IsString()
  @IsIn(['conversations', 'knowledge', 'memories'])
  type: string;

  @ApiProperty({ description: '导出格式', example: 'json', enum: ['json', 'csv', 'markdown'] })
  @IsString()
  @IsIn(['json', 'csv', 'markdown'])
  format: string;

  @ApiProperty({ description: '过滤条件', required: false, type: ExportFiltersDto })
  @IsOptional()
  @IsObject()
  filters?: ExportFiltersDto;
}
