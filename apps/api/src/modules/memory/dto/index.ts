import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MemoryKindDto {
  LONG = 'LONG',
  EPISODIC = 'EPISODIC',
}

export class CreateMemoryDto {
  @ApiProperty({ description: '记忆类型', enum: MemoryKindDto })
  @IsEnum(MemoryKindDto)
  kind: MemoryKindDto;

  @ApiProperty({ description: '记忆内容' })
  @IsString()
  content: string;

  @ApiProperty({ description: '重要性（0-1）', required: false })
  @IsOptional()
  @IsNumber()
  importance?: number;
}

export class UpdateMemoryDto {
  @ApiProperty({ description: '记忆内容', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: '重要性（0-1）', required: false })
  @IsOptional()
  @IsNumber()
  importance?: number;
}
