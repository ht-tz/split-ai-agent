import { Global, Module } from '@nestjs/common';
import { LLMProviderService } from './llm.service';
import { OpenAICompatibleEmbeddingProvider } from './providers/embedding/openai-compatible.provider';
import { PrismaModule } from '../prisma/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  providers: [LLMProviderService, OpenAICompatibleEmbeddingProvider],
  exports: [LLMProviderService, OpenAICompatibleEmbeddingProvider],
})
export class LLMModule {}
