import { IsString, IsNumber, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RecordMetricDto {
  @ApiProperty({ description: '指标名称', example: 'response_time' })
  @IsString()
  name: string;

  @ApiProperty({ description: '指标值', example: 150.5 })
  @IsNumber()
  value: number;

  @ApiProperty({ description: '标签', required: false })
  @IsOptional()
  @IsObject()
  tags?: any;
}
