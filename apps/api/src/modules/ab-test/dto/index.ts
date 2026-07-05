import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAbTestDto {
  @ApiProperty({ description: '测试名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '变体配置 JSON' })
  @IsObject()
  variants: any;
}

export class UpdateAbTestDto {
  @ApiProperty({ description: '测试名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '变体配置 JSON', required: false })
  @IsOptional()
  @IsObject()
  variants?: any;
}
