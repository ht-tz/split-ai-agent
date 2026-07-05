import { Module } from '@nestjs/common';
import { MultiAgentService } from './multi-agent.service';
import { MultiAgentController } from './multi-agent.controller';

@Module({
  controllers: [MultiAgentController],
  providers: [MultiAgentService],
  exports: [MultiAgentService],
})
export class MultiAgentModule {}
