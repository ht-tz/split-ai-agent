import { IsString, IsOptional, IsBoolean, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAgentDto {
  @ApiProperty({ description: 'Agent 标识（slug）' })
  @IsString()
  slug: string;

  @ApiProperty({ description: 'Agent 名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '系统提示词' })
  @IsString()
  systemPrompt: string;

  @ApiProperty({ description: '头像 URL', required: false })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ description: '标签', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: '配置 JSON', required: false })
  @IsOptional()
  config?: any;
}

export class UpdateAgentDto {
  @ApiProperty({ description: 'Agent 名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '系统提示词', required: false })
  @IsOptional()
  @IsString()
  systemPrompt?: string;

  @ApiProperty({ description: '头像 URL', required: false })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiProperty({ description: '标签', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: '配置 JSON', required: false })
  @IsOptional()
  config?: any;

  @ApiProperty({ description: '是否发布', required: false })
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}
