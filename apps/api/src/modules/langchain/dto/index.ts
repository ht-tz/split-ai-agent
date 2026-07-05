import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateChainDto {
  @ApiProperty({ description: '链名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '链类型', example: 'sequential' })
  @IsString()
  type: string;

  @ApiProperty({ description: '配置', required: false })
  @IsOptional()
  @IsObject()
  config?: any;
}
