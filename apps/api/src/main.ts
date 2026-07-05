import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { apiConfig } from '@ai/config';
import { AppLoggerService } from './common/logger/logger.service';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // 使用自定义日志
  const logger = app.get(AppLoggerService);
  app.useLogger(logger);

  // 安全头
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https://api.openai.com'],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );

  // 信任代理 (Nginx)
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // 全局前缀
  app.setGlobalPrefix(apiConfig.prefix);

  // 全局异常过滤器
  app.useGlobalFilters(new AllExceptionsFilter());

  // 全局拦截器
  app.useGlobalInterceptors(new TransformInterceptor(), new LoggingInterceptor());

  // 全局管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS
  app.enableCors({
    origin: process.env.APP_URL || apiConfig.cors.origin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  });

  // Swagger 文档 (仅开发环境)
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('NEXUS AI Agent API')
      .setDescription('NEXUS AI Agent 后端 API 文档')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('health', '健康检查')
      .addTag('auth', '认证模块')
      .addTag('users', '用户模块')
      .addTag('chat', '聊天模块')
      .addTag('agents', 'Agent 模块')
      .addTag('tools', '工具模块')
      .addTag('knowledge', '知识库模块')
      .addTag('memories', '记忆模块')
      .addTag('prompts', '提示词模块')
      .addTag('model-configs', '模型配置模块')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  // 优雅关闭
  app.enableShutdownHooks();

  // 启动
  await app.listen(apiConfig.port);

  logger.log(`🚀 API Server running on http://localhost:${apiConfig.port}`, 'Bootstrap');
  if (process.env.NODE_ENV !== 'production') {
    logger.log(
      `📚 Swagger Docs: http://localhost:${apiConfig.port}/api/docs`,
      'Bootstrap',
    );
  }
}

bootstrap();
