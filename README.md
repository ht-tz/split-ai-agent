# SplitAiAgent - NEXUS AI Agent 前后端分离架构

将 NEXUS AI Agent 项目从 Next.js 单体架构拆分为前后端分离的工业级生产架构。

## 技术栈

| 层级 | 技术选型 |
|------|----------|
| 前端构建 | Vite 6 |
| 前端框架 | React 19 |
| 前端路由 | React Router v7 |
| 前端样式 | Tailwind CSS 4 + Radix UI |
| 前端状态 | Zustand 5 + React Query |
| 后端框架 | NestJS |
| ORM | Prisma |
| 数据库 | PostgreSQL + pgvector |
| 缓存 | Redis |
| Monorepo | Turborepo + pnpm workspaces |
| 容器化 | Docker + Docker Compose |

## 项目结构

```
splitAiAgent/
├── apps/
│   ├── web/                    # Vite + React 19 前端
│   └── api/                    # NestJS 后端
├── packages/
│   ├── shared/                 # 共享类型和工具
│   ├── ui/                     # 共享 UI 组件
│   ├── database/               # Prisma schema
│   └── config/                 # 共享配置
├── docker/                     # Docker 配置
├── scripts/                    # 脚本工具
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

## 快速开始

### 环境要求

- Node.js >= 20
- pnpm >= 10
- Docker & Docker Compose（可选）

### 安装依赖

```bash
# 运行设置脚本
./scripts/setup.sh

# 或手动执行
pnpm install
cp .env.example .env
pnpm db:generate
```

### 配置环境变量

编辑 `.env` 文件，配置以下变量：

```bash
# 数据库
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aiagent

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key

# AI Providers
OPENAI_API_KEY=your-api-key
```

### 启动开发服务器

```bash
# 启动数据库（使用 Docker）
docker-compose up -d postgres redis

# 推送数据库 schema
pnpm db:push

# 启动所有服务
pnpm dev
```

访问：
- 前端: http://localhost:3000
- API: http://localhost:4000
- API 文档: http://localhost:4000/api/docs

### 构建项目

```bash
./scripts/build.sh
```

### Docker 部署

```bash
# 开发环境
docker-compose up -d

# 生产环境
./scripts/deploy.sh
```

## 可用命令

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 构建项目 |
| `pnpm lint` | 代码检查 |
| `pnpm test` | 运行测试 |
| `pnpm db:generate` | 生成 Prisma Client |
| `pnpm db:push` | 推送数据库 schema |
| `pnpm db:migrate` | 运行数据库迁移 |
| `pnpm db:seed` | 填充测试数据 |
| `pnpm db:studio` | 打开 Prisma Studio |

## API 模块

| 模块 | 说明 | API 前缀 |
|------|------|----------|
| Auth | 认证 | `/api/auth` |
| User | 用户 | `/api/users` |
| Chat | 聊天 | `/api/chat` |
| Agent | Agent | `/api/agents` |
| Tool | 工具 | `/api/tools` |
| Knowledge | 知识库 | `/api/knowledge` |
| Memory | 记忆 | `/api/memories` |
| Prompt | 提示词 | `/api/prompts` |
| ModelConfig | 模型配置 | `/api/model-configs` |

## 前端页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 登录 | `/auth/login` | 用户登录 |
| 注册 | `/auth/register` | 用户注册 |
| 聊天 | `/chat` | 主对话页面 |
| 知识库 | `/knowledge` | 文档管理 |
| 记忆 | `/memory` | 记忆系统 |
| 提示词 | `/prompts` | 模板管理 |
| 设置 | `/settings` | 配置管理 |

## 开发指南

### 添加新模块（后端）

1. 在 `apps/api/src/modules/` 创建模块目录
2. 创建 `xxx.module.ts`, `xxx.controller.ts`, `xxx.service.ts`
3. 在 `app.module.ts` 注册模块

### 添加新页面（前端）

1. 在 `apps/web/src/pages/` 创建页面组件
2. 在 `router/index.tsx` 添加路由
3. 如需 API 调用，在 `api/` 目录添加接口

## 许可证

MIT
