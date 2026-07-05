# SplitAiAgent 生产级工程化配置计划

> 日期：2026-07-05
> 目标：将项目从基础脚手架升级为工业级生产配置

## 一、配置概览

### 1.1 当前状态

项目已有基础结构，但缺少以下生产级配置：
- ❌ ESLint 代码检查
- ❌ Prettier 代码格式化
- ❌ Husky Git hooks
- ❌ commitlint 提交规范
- ❌ 测试框架配置
- ❌ CI/CD 配置
- ❌ 环境变量验证
- ❌ 日志框架
- ❌ 健康检查
- ❌ Docker 优化

### 1.2 目标状态

```
生产级配置清单：
├── 代码质量 (ESLint + Prettier + Husky)
├── 测试体系 (Jest + Vitest + Playwright)
├── CI/CD (GitHub Actions)
├── 环境管理 (Zod 验证)
├── 日志监控 (结构化日志 + 健康检查)
├── 安全加固 (Helmet + CORS + CSP)
├── Docker 优化 (多阶段构建 + 健康检查)
└── 文档完善 (API + 开发 + 部署)
```

---

## 二、详细配置清单

### 阶段一：代码质量基础 (优先级: P0)

#### 2.1 ESLint 配置

**根目录 `eslint.config.mjs`** (Flat Config)
```javascript
import js from '@eslint/js';
import ts from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
];
```

**apps/api/.eslintrc.json** (NestJS 特殊规则)
```json
{
  "extends": ["../../.eslintrc.json"],
  "rules": {
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/explicit-module-boundary-types": "off"
  }
}
```

**apps/web/.eslintrc.json** (React 特殊规则)
```json
{
  "extends": ["../../.eslintrc.json", "plugin:react/recommended", "plugin:react-hooks/recommended"],
  "plugins": ["react", "react-hooks"],
  "settings": {
    "react": { "version": "detect" }
  }
}
```

#### 2.2 Prettier 配置

**根目录 `.prettierrc`**
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

**根目录 `.prettierignore`
```
dist/
build/
node_modules/
.next/
coverage/
*.min.js
pnpm-lock.yaml
```

#### 2.3 Husky + lint-staged

**安装依赖**
```bash
pnpm add -Dw husky lint-staged
```

**.husky/pre-commit**
```bash
pnpm lint-staged
```

**.husky/commit-msg**
```bash
pnpm commitlint --edit $1
```

**package.json (根目录)**
```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml}": ["prettier --write"]
  }
}
```

#### 2.4 commitlint

**根目录 `commitlint.config.js`**
```javascript
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor',
      'perf', 'test', 'build', 'ci', 'chore', 'revert'
    ]],
    'scope-enum': [2, 'always', [
      'api', 'web', 'shared', 'ui', 'database', 'config', 'docker', 'ci'
    ]],
  },
};
```

---

### 阶段二：TypeScript 增强 (优先级: P0)

#### 2.5 根目录 tsconfig.base.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

各子项目继承：
```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist"
  }
}
```

---

### 阶段三：测试框架 (优先级: P1)

#### 2.6 后端测试 (Jest)

**apps/api/jest.config.ts**
```typescript
export default {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

**测试文件结构**
```
apps/api/
├── src/
│   └── modules/
│       └── auth/
│           ├── auth.service.spec.ts      # 单元测试
│           └── __tests__/
│               └── auth.e2e-spec.ts      # 集成测试
└── test/
    └── e2e/
        └── auth.e2e-spec.ts              # E2E 测试
```

#### 2.7 前端测试 (Vitest)

**apps/web/vitest.config.ts**
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**apps/web/src/test/setup.ts**
```typescript
import '@testing-library/jest-dom';
```

#### 2.8 E2E 测试 (Playwright)

**apps/web/playwright.config.ts**
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

---

### 阶段四：CI/CD 配置 (优先级: P1)

#### 2.9 GitHub Actions

**.github/workflows/ci.yml**
```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint

  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: pgvector/pgvector:pg16
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: aiagent_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/aiagent_test

  build:
    runs-on: ubuntu-latest
    needs: [lint, test]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build

  e2e:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter web exec playwright install --with-deps
      - run: pnpm --filter web exec playwright test
```

**.github/workflows/deploy.yml**
```yaml
name: Deploy

on:
  push:
    branches: [main]
    tags: ['v*']

jobs:
  deploy-staging:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Staging
        run: |
          # 部署到 staging 环境
          echo "Deploying to staging..."

  deploy-production:
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Production
        run: |
          # 部署到生产环境
          echo "Deploying to production..."
```

---

### 阶段五：环境管理 (优先级: P1)

#### 2.10 环境变量验证

**apps/api/src/config/env.validation.ts**
```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('4000').transform(Number),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  DEEPSEEK_API_KEY: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('❌ 环境变量验证失败:');
    console.error(result.error.format());
    process.exit(1);
  }
  return result.data;
}
```

**apps/web/src/env.ts**
```typescript
import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.string().url(),
});

export const env = envSchema.parse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
});
```

---

### 阶段六：日志与监控 (优先级: P1)

#### 2.11 结构化日志

**apps/api/src/common/logger/logger.service.ts**
```typescript
import { Injectable, LoggerService } from '@nestjs/common';
import pino from 'pino';

@Injectable()
export class AppLoggerService implements LoggerService {
  private logger: pino.Logger;

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      transport: process.env.NODE_ENV === 'development'
        ? { target: 'pino-pretty' }
        : undefined,
    });
  }

  log(message: string, context?: string) {
    this.logger.info({ context }, message);
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error({ context, trace }, message);
  }

  warn(message: string, context?: string) {
    this.logger.warn({ context }, message);
  }

  debug(message: string, context?: string) {
    this.logger.debug({ context }, message);
  }

  verbose(message: string, context?: string) {
    this.logger.trace({ context }, message);
  }
}
```

#### 2.12 健康检查

**apps/api/src/health/health.controller.ts**
```typescript
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../core/prisma/prisma.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: '健康检查' })
  async check() {
    const checks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: await this.checkDatabase(),
      },
    };

    return checks;
  }

  @Get('ready')
  @ApiOperation({ summary: '就绪检查' })
  async ready() {
    const dbOk = await this.checkDatabase();
    if (!dbOk) {
      throw new Error('Database not ready');
    }
    return { status: 'ready' };
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
```

---

### 阶段七：安全加固 (优先级: P1)

#### 2.13 安全中间件

**apps/api/src/main.ts 增强**
```typescript
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  // 安全头
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  // CORS
  app.enableCors({
    origin: process.env.APP_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  });

  // 信任代理 (Nginx)
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  await app.listen(process.env.PORT || 4000);
}
```

---

### 阶段八：Docker 优化 (优先级: P2)

#### 2.14 Dockerfile 优化

**docker/api.Dockerfile (优化版)**
```dockerfile
# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/*/package.json ./packages/
COPY apps/api/package.json ./apps/api/

RUN pnpm install --frozen-lockfile --prod && \
    cp -R node_modules /prod_node_modules && \
    pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @ai/database build && \
    pnpm --filter @ai/shared build && \
    pnpm --filter @ai/config build && \
    pnpm --filter api build

# 生产阶段
FROM node:20-alpine AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nestjs && \
    adduser --system --uid 1001 nestjs

COPY --from=builder --chown=nestjs:nestjs /app/apps/api/dist ./dist
COPY --from=builder --chown=nestjs:nestjs /prod_node_modules ./node_modules
COPY --from=builder --chown=nestjs:nestjs /app/packages/database/prisma ./prisma
COPY --from=builder --chown=nestjs:nestjs /app/apps/api/package.json ./

RUN npx prisma generate

USER nestjs
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/api/health || exit 1

CMD ["node", "dist/main.js"]
```

#### 2.15 Docker Compose 健康检查

**docker/docker-compose.yml 增强**
```yaml
services:
  api:
    healthcheck:
      test: ['CMD', 'wget', '--spider', '-q', 'http://localhost:4000/api/health']
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

---

### 阶段九：Turbo 缓存优化 (优先级: P2)

#### 2.16 turbo.json 增强

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"],
      "env": ["NODE_ENV"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"],
      "env": ["DATABASE_URL", "NODE_ENV"]
    },
    "test:e2e": {
      "dependsOn": ["build"],
      "outputs": ["playwright-report/**"],
      "env": ["DATABASE_URL", "CI"]
    },
    "db:generate": {
      "cache": false
    },
    "db:push": {
      "cache": false,
      "env": ["DATABASE_URL"]
    },
    "db:migrate": {
      "cache": false,
      "env": ["DATABASE_URL"]
    },
    "db:seed": {
      "cache": false,
      "env": ["DATABASE_URL"]
    },
    "type-check": {
      "dependsOn": ["^build"],
      "outputs": []
    }
  }
}
```

---

### 阶段十：文档完善 (优先级: P2)

#### 2.17 开发文档

**docs/CONTRIBUTING.md**
- 开发环境搭建
- 代码规范
- 提交规范
- PR 流程
- 测试指南

**docs/ARCHITECTURE.md**
- 系统架构图
- 模块职责
- 数据流
- 部署架构

**docs/DEPLOYMENT.md**
- 环境准备
- 配置说明
- 部署步骤
- 监控告警

---

## 三、执行顺序

```
阶段一：代码质量 (Day 1)
  ├── ESLint 配置
  ├── Prettier 配置
  ├── Husky + lint-staged
  └── commitlint

阶段二：TypeScript 增强 (Day 1)
  ├── tsconfig.base.json
  └── 子项目继承

阶段三：测试框架 (Day 2)
  ├── Jest 配置 (后端)
  ├── Vitest 配置 (前端)
  └── Playwright 配置 (E2E)

阶段四：CI/CD (Day 2)
  ├── GitHub Actions CI
  └── GitHub Actions Deploy

阶段五：环境管理 (Day 3)
  ├── Zod 环境验证
  └── .env.example 更新

阶段六：日志监控 (Day 3)
  ├── Pino 日志
  └── 健康检查端点

阶段七：安全加固 (Day 3)
  ├── Helmet
  ├── CORS
  └── CSP

阶段八：Docker 优化 (Day 4)
  ├── 多阶段构建
  ├── 健康检查
  └── 资源限制

阶段九：Turbo 优化 (Day 4)
  └── 缓存策略

阶段十：文档 (Day 4)
  ├── CONTRIBUTING.md
  ├── ARCHITECTURE.md
  └── DEPLOYMENT.md
```

---

## 四、依赖清单

### 新增 devDependencies

```json
{
  "root": {
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "@commitlint/cli": "^19.0.0",
    "@commitlint/config-conventional": "^19.0.0",
    "eslint": "^9.0.0",
    "@eslint/js": "^9.0.0",
    "typescript-eslint": "^8.0.0",
    "eslint-config-prettier": "^9.0.0",
    "prettier": "^3.0.0"
  },
  "apps/api": {
    "jest": "^29.7.0",
    "ts-jest": "^29.2.0",
    "@types/jest": "^29.5.0",
    "supertest": "^7.0.0",
    "@types/supertest": "^6.0.0",
    "pino": "^9.0.0",
    "pino-pretty": "^11.0.0",
    "helmet": "^7.1.0",
    "zod": "^3.23.0"
  },
  "apps/web": {
    "vitest": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "@testing-library/user-event": "^14.0.0",
    "jsdom": "^24.0.0",
    "@playwright/test": "^1.45.0",
    "zod": "^3.23.0"
  }
}
```

---

## 五、验收标准

- [ ] `pnpm lint` 全项目通过
- [ ] `pnpm format` 格式化无变更
- [ ] `pnpm test` 单元测试覆盖率 ≥ 80%
- [ ] `pnpm test:e2e` E2E 测试通过
- [ ] `pnpm build` 构建成功
- [ ] `docker-compose up` 所有服务启动
- [ ] `/api/health` 返回 200
- [ ] GitHub Actions CI 通过
- [ ] 环境变量验证失败时正确报错
- [ ] 日志输出结构化 JSON
