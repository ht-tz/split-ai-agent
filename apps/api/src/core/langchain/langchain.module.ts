import { Global, Module } from '@nestjs/common';
import { LangChainService } from './langchain.service';

@Global()
@Module({
  providers: [LangChainService],
  exports: [LangChainService],
})
export class LangChainModule {}
