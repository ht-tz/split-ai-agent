import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExportDto {
  @ApiProperty({ description: '导出类型', example: 'conversations' })
  @IsString()
  type: string;

  @ApiProperty({ description: '导出格式', example: 'json' })
  @IsString()
  format: string;

  @ApiProperty({ description: '过滤条件', required: false })
  @IsOptional()
  @IsObject()
  filters?: any;
}
