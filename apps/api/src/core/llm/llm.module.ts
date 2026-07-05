import { Global, Module } from '@nestjs/common';
import { LLMProviderService } from './llm.service';

@Global()
@Module({
  providers: [LLMProviderService],
  exports: [LLMProviderService],
})
export class LLMModule {}
