import { Global, Module } from '@nestjs/common';
import { LLMProviderService } from './llm.service';
import { OpenAICompatibleEmbeddingProvider } from './providers/embedding/openai-compatible.provider';

@Global()
@Module({
  providers: [LLMProviderService, OpenAICompatibleEmbeddingProvider],
  exports: [LLMProviderService, OpenAICompatibleEmbeddingProvider],
})
export class LLMModule {}
