import { Global, Module } from '@nestjs/common';
import { LangChainService } from './langchain.service';
import { RAGService } from './rag';

@Global()
@Module({
  providers: [LangChainService, RAGService],
  exports: [LangChainService, RAGService],
})
export class LangChainModule {}
