import { IsString, IsOptional, IsBoolean, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateToolDto {
  @ApiProperty({ description: '工具名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '工具描述' })
  @IsString()
  description: string;

  @ApiProperty({ description: '参数定义 JSON' })
  @IsObject()
  parameters: any;

  @ApiProperty({ description: '是否内置工具', required: false })
  @IsOptional()
  @IsBoolean()
  isBuiltin?: boolean;
}

export class UpdateToolDto {
  @ApiProperty({ description: '工具名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '工具描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '参数定义 JSON', required: false })
  @IsOptional()
  @IsObject()
  parameters?: any;

  @ApiProperty({ description: '是否启用', required: false })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
