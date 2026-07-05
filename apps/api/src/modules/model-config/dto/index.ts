import { IsString, IsOptional, IsBoolean, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateModelConfigDto {
  @ApiProperty({ description: '配置名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '提供商', example: 'openai' })
  @IsString()
  provider: string;

  @ApiProperty({ description: '模型名称', example: 'gpt-4' })
  @IsString()
  model: string;

  @ApiProperty({ description: 'API Key', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: 'Base URL', required: false })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({ description: '是否激活', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: '额外配置', required: false })
  @IsOptional()
  @IsObject()
  config?: any;
}

export class UpdateModelConfigDto {
  @ApiProperty({ description: '配置名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '提供商', required: false })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ description: '模型名称', required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ description: 'API Key', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: 'Base URL', required: false })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({ description: '是否激活', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: '额外配置', required: false })
  @IsOptional()
  @IsObject()
  config?: any;
}
