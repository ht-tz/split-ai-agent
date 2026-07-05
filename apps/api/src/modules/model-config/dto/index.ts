import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateModelConfigDto {
  @ApiProperty({ description: '模型 ID', example: 'gpt-4o' })
  @IsString()
  modelId: string;

  @ApiProperty({ description: '显示名称', example: 'GPT-4o' })
  @IsString()
  label: string;

  @ApiProperty({ description: '厂商名称', example: 'OpenAI' })
  @IsString()
  vendor: string;

  @ApiProperty({ description: 'API 基础 URL', example: 'https://api.openai.com/v1' })
  @IsString()
  baseUrl: string;

  @ApiProperty({ description: 'API Key', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: '温度参数 (0-2)', required: false, example: 0.7 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;
}

export class UpdateModelConfigDto {
  @ApiProperty({ description: '显示名称', required: false })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ description: '厂商名称', required: false })
  @IsOptional()
  @IsString()
  vendor?: string;

  @ApiProperty({ description: 'API 基础 URL', required: false })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({ description: 'API Key', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: '温度参数 (0-2)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;
}
