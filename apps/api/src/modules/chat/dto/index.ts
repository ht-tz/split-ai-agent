import { IsString, IsOptional, IsArray, ValidateNested, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSessionDto {
  @ApiProperty({ description: '会话标题' })
  @IsString()
  title: string;

  @ApiProperty({ description: '关联 Agent ID', required: false })
  @IsOptional()
  @IsString()
  agentId?: string;
}

export class AttachmentDto {
  @ApiProperty({ description: '附件类型', enum: ['image', 'file', 'url'] })
  @IsString()
  type: 'image' | 'file' | 'url';

  @ApiProperty({ description: '附件内容（base64 或 URL）' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: '文件名' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'MIME 类型' })
  @IsOptional()
  @IsString()
  mimeType?: string;
}

export class ToolCallDto {
  @ApiProperty({ description: '工具名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '工具参数' })
  @IsObject()
  args: Record<string, unknown>;
}

export class SendMessageDto {
  @ApiProperty({ description: '消息内容' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: '附件列表', type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];

  @ApiPropertyOptional({ description: '工具调用列表', type: [ToolCallDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToolCallDto)
  toolCalls?: ToolCallDto[];

  @ApiPropertyOptional({ description: '使用的 Provider ID', default: 'mock' })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiPropertyOptional({ description: '指定模型' })
  @IsOptional()
  @IsString()
  model?: string;
}
