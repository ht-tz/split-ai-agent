# SplitAiAgent 项目配置

> NEXUS AI Agent - 前后端分离的 AI 智能体学习平台

## 相关文档

- @docs/CONTRIBUTING.md - 贡献指南
- @docs/ARCHITECTURE.md - 系统架构
- @docs/DEPLOYMENT.md - 部署指南
- @packages/database/prisma/schema.prisma - 数据库 Schema
- @apps/api/src/app.module.ts - 后端模块配置
- @apps/web/src/router/index.tsx - 前端路由配置

## 项目概述

将 NEXUS AI Agent 从 Next.js 单体架构拆分为前后端分离的 Monorepo 架构。

**技术栈：**

- 前端：Vite 6 + React 19 + React Router v7 + Tailwind CSS 4 + Radix UI + Zustand 5
- 后端：NestJS + Prisma + PostgreSQL + pgvector
- Monorepo：Turborepo + pnpm workspaces
- 部署：Docker + Docker Compose

## 核心规则

### 代码规范

1. **TypeScript 严格模式** - 不允许 `any`，必须定义类型
2. **单一职责** - 每个文件只做一件事，文件不超过 300 行
3. **命名规范**：
   - 文件名：kebab-case (`user.service.ts`)
   - 类名：PascalCase (`UserService`)
   - 函数/变量：camelCase (`getUserById`)
   - 常量：UPPER_SNAKE_CASE (`MAX_FILE_SIZE`)
   - 接口：不加 `I` 前缀 (`User`, `Session`)
4. **中文注释** - 所有公共 API 必须有中文注释
5. **错误处理** - 不允许吞掉错误，必须处理或抛出

### 测试要求

1. **测试先行** - 实现功能前先写测试
2. **覆盖率** - 单元测试覆盖率 ≥ 80%
3. **测试类型**：
   - 后端：Jest 单元测试 + Supertest 集成测试
   - 前端：Vitest 单元测试 + Playwright E2E 测试
4. **测试命名** - `xxx.spec.ts` 或 `xxx.test.ts`

### Git 规范

1. **提交格式** - Conventional Commits：
   ```
   <type>(<scope>): <subject>
   ```
2. **类型**：feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
3. **作用域**：api, web, shared, ui, database, config, docker, ci
4. **分支命名**：`feat/xxx`, `fix/xxx`, `docs/xxx`

### 安全要求

1. **敏感信息** - 绝不提交 `.env`、密钥、Token
2. **输入验证** - 所有用户输入必须验证 (class-validator / Zod)
3. **SQL 注入** - 使用 Prisma ORM，禁止拼接 SQL
4. **认证** - JWT + OAuth 2.0
5. **授权** - RBAC 角色控制

## 项目结构

```
splitAiAgent/
├── apps/
│   ├── web/          # Vite + React 19 前端
│   └── api/          # NestJS 后端
├── packages/
│   ├── shared/       # 共享类型和工具
│   ├── ui/           # 共享 UI 组件
│   ├── database/     # Prisma schema
│   └── config/       # 共享配置
├── docker/           # Docker 配置
├── docs/             # 文档
└── scripts/          # 脚本工具
```

## 常用命令

```bash
# 开发
pnpm dev                    # 启动所有服务
pnpm --filter api dev       # 仅启动后端
pnpm --filter web dev       # 仅启动前端

# 测试
pnpm test                   # 运行所有测试
pnpm --filter api test      # 后端测试
pnpm --filter web test      # 前端测试
pnpm --filter web test:e2e  # E2E 测试

# 代码质量
pnpm lint                   # ESLint 检查
pnpm lint:fix               # ESLint 修复
pnpm format                 # Prettier 格式化
pnpm type-check             # 类型检查

# 构建
pnpm build                  # 构建所有包
pnpm clean                  # 清理构建产物

# 数据库
pnpm db:generate            # 生成 Prisma Client
pnpm db:push                # 推送 Schema
pnpm db:migrate             # 运行迁移
pnpm db:seed                # 填充数据
pnpm db:studio              # 打开 Prisma Studio

# Docker
docker-compose up -d        # 启动所有服务
docker-compose down         # 停止所有服务
docker-compose logs -f      # 查看日志
```

## 模块说明

### 后端模块 (18 个)

| 模块              | 职责             | API 前缀           |
| ----------------- | ---------------- | ------------------ |
| AuthModule        | JWT + OAuth 认证 | /api/auth          |
| UserModule        | 用户信息管理     | /api/users         |
| ChatModule        | SSE 流式对话     | /api/chat          |
| AgentModule       | Agent 运行调度   | /api/agents        |
| ToolModule        | 工具注册执行     | /api/tools         |
| KnowledgeModule   | 知识库 RAG       | /api/knowledge     |
| MemoryModule      | 记忆系统         | /api/memories      |
| ExperienceModule  | 经验案例         | /api/experiences   |
| PromptModule      | 提示词模板       | /api/prompts       |
| ModelConfigModule | 模型配置         | /api/model-configs |
| MultiAgentModule  | 多智能体协作     | /api/multi-agent   |
| ReasoningModule   | 推理分解反思     | /api/reasoning     |
| LangChainModule   | LangGraph 图执行 | /api/langchain     |
| EvaluationModule  | 模型评估         | /api/evaluation    |
| ABTestModule      | A/B 测试         | /api/ab-test       |
| ExportModule      | 数据导出         | /api/export        |
| FileModule        | 文件管理         | /api/files         |
| PerformanceModule | 性能监控         | /api/performance   |

### 前端页面 (17 个)

| 页面              | 路径                | 说明             |
| ----------------- | ------------------- | ---------------- |
| LoginPage         | /auth/login         | 用户登录         |
| RegisterPage      | /auth/register      | 用户注册         |
| ChatPage          | /chat               | 主对话页面       |
| KnowledgePage     | /knowledge          | 知识库管理       |
| MemoryPage        | /memory             | 记忆系统         |
| PromptsPage       | /prompts            | 提示词管理       |
| PlaygroundPage    | /prompts/playground | 提示词测试       |
| ReasoningPage     | /reasoning          | 推理实验         |
| LangChainPage     | /langchain          | LangChain 可视化 |
| CollaborationPage | /collaboration      | 多人协作         |
| DocsPage          | /docs               | 文档列表         |
| DocDetailPage     | /docs/:slug         | 文档详情         |
| SettingsPage      | /settings           | 设置管理         |
| ModelConfigPage   | /settings/models    | 模型配置         |
| ProfilePage       | /settings/profile   | 个人资料         |
| UsersPage         | /admin/users        | 用户管理         |
| NotFoundPage      | *                   | 404 页面         |

## 环境变量

必需的环境变量：

```bash
# 数据库
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aiagent

# JWT
JWT_SECRET=your-jwt-secret-at-least-32-characters

# AI Providers (至少一个)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
DEEPSEEK_API_KEY=sk-...

# 应用
APP_URL=http://localhost:3000
```

可选的环境变量：

```bash
# Redis
REDIS_URL=redis://localhost:6379

# OAuth
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# 日志
LOG_LEVEL=info
```

## 注意事项

1. **SSE 流式对话** - NestJS 使用 `@Sse()` 装饰器或自定义 Response
2. **LangChain 迁移** - LangGraph 代码需要适配 NestJS 依赖注入
3. **Prisma Schema** - 使用 camelCase 命名
4. **共享类型** - packages/shared 包存放跨项目类型
5. **UI 组件** - packages/ui 包存放 Radix UI 组件
