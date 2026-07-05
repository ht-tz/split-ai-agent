import { Module } from '@nestjs/common';
import { LangchainService } from './langchain.service';
import { GraphService } from './graph.service';
import { LangchainController } from './langchain.controller';
import { LLMModule } from '../../core/llm/llm.module';
import { LangChainModule } from '../../core/langchain/langchain.module';

@Module({
  imports: [LLMModule, LangChainModule],
  controllers: [LangchainController],
  providers: [LangchainService, GraphService],
  exports: [LangchainService, GraphService],
})
export class LangchainModule {}
