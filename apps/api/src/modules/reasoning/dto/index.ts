import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReasoningDto {
  @ApiProperty({ description: 'Agent ID' })
  @IsString()
  agentId: string;

  @ApiProperty({ description: '会话 ID' })
  @IsString()
  sessionId: string;
}
