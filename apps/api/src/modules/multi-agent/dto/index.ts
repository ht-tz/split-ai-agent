import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ description: '团队名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '团队配置 JSON' })
  @IsObject()
  config: any;
}

export class RunTeamDto {
  @ApiProperty({ description: '输入内容' })
  @IsString()
  input: string;
}
