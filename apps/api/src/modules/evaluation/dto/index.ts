import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEvaluationDto {
  @ApiProperty({ description: '评估名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '评估类型', example: 'accuracy' })
  @IsString()
  type: string;

  @ApiProperty({ description: '评估配置', required: false })
  @IsOptional()
  @IsObject()
  config?: any;
}
