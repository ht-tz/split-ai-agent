import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty({ description: '会话标题' })
  @IsString()
  title: string;

  @ApiProperty({ description: '关联 Agent ID', required: false })
  @IsOptional()
  @IsString()
  agentId?: string;
}

export class SendMessageDto {
  @ApiProperty({ description: '消息内容' })
  @IsString()
  content: string;
}
