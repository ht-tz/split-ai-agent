import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { PrismaModule } from './core/prisma/prisma.module';
import { LoggerModule } from './common/logger/logger.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ChatModule } from './modules/chat/chat.module';
import { AgentModule } from './modules/agent/agent.module';
import { ToolModule } from './modules/tool/tool.module';
import { KnowledgeModule } from './modules/knowledge/knowledge.module';
import { MemoryModule } from './modules/memory/memory.module';
import { ExperienceModule } from './modules/experience/experience.module';
import { PromptModule } from './modules/prompt/prompt.module';
import { ModelConfigModule } from './modules/model-config/model-config.module';
import { MultiAgentModule } from './modules/multi-agent/multi-agent.module';
import { ReasoningModule } from './modules/reasoning/reasoning.module';
import { LangChainModule } from './modules/langchain/langchain.module';
import { EvaluationModule } from './modules/evaluation/evaluation.module';
import { ABTestModule } from './modules/ab-test/ab-test.module';
import { ExportModule } from './modules/export/export.module';
import { FileModule } from './modules/file/file.module';
import { PerformanceModule } from './modules/performance/performance.module';
import { apiConfig, redisConfig } from '@ai/config';

@Module({
  imports: [
    // 核心模块
    PrismaModule,
    LoggerModule,
    HealthModule,

    // 限流模块
    ThrottlerModule.forRoot([{
      ttl: apiConfig.rateLimit.windowMs,
      limit: apiConfig.rateLimit.max,
    }]),

    // 缓存模块
    CacheModule.register({
      isGlobal: true,
      url: redisConfig.url,
    }),

    // 业务模块
    AuthModule,
    UserModule,
    ChatModule,
    AgentModule,
    ToolModule,
    KnowledgeModule,
    MemoryModule,
    ExperienceModule,
    PromptModule,
    ModelConfigModule,
    MultiAgentModule,
    ReasoningModule,
    LangChainModule,
    EvaluationModule,
    ABTestModule,
    ExportModule,
    FileModule,
    PerformanceModule,
  ],
})
export class AppModule {}
