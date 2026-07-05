# 系统架构

本文档描述 NEXUS AI Agent 项目的整体架构设计。

## 架构概览

```
┌─────────────────────────────────────────────────────────────────┐
│                           用户浏览器                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Vite + React 19                                          │  │
│  │  ├── React Router v7 (客户端路由)                          │  │
│  │  ├── Radix UI + Tailwind CSS (UI)                         │  │
│  │  ├── Zustand (状态管理)                                    │  │
│  │  ├── React Query (数据获取)                                │  │
│  │  └── Axios (HTTP 客户端)                                   │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ HTTP/REST + SSE
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Nginx 反向代理                           │
│                    (生产环境 / 本地可选)                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       NestJS 后端服务                            │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  业务模块 (Modules)                                        │  │
│  │  ├── AuthModule      (JWT + OAuth 认证)                    │  │
│  │  ├── ChatModule      (SSE 流式对话)                        │  │
│  │  ├── AgentModule     (Agent 运行调度)                      │  │
│  │  ├── ToolModule      (工具注册执行)                        │  │
│  │  ├── KnowledgeModule (知识库 RAG)                          │  │
│  │  ├── MemoryModule    (记忆系统)                            │  │
│  │  └── ...更多模块                                          │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  核心服务 (Core)                                           │  │
│  │  ├── PrismaService    (数据库 ORM)                         │  │
│  │  ├── LLMProviderService (多模型调用)                       │  │
│  │  ├── LangChainService  (AI 编排)                           │  │
│  │  ├── CacheService     (Redis 缓存)                         │  │
│  │  └── EventEmitterService (事件总线)                        │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                    │               │               │
                    ▼               ▼               ▼
         ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
         │  PostgreSQL  │ │    Redis     │ │  AI 服务     │
         │  + pgvector  │ │   (缓存)     │ │  (OpenAI等)  │
         └──────────────┘ └──────────────┘ └──────────────┘
```

## Monorepo 结构

```
splitAiAgent/
├── apps/                    # 应用层
│   ├── web/                 # 前端应用 (Vite + React 19)
│   └── api/                 # 后端应用 (NestJS)
│
├── packages/                # 共享包
│   ├── shared/              # 共享类型和工具函数
│   ├── ui/                  # 共享 UI 组件 (Radix UI)
│   ├── database/            # Prisma schema 和迁移
│   └── config/              # 共享配置
│
├── docker/                  # Docker 配置
├── docs/                    # 项目文档
└── scripts/                 # 工具脚本
```

## 后端架构

### 模块化设计

```
apps/api/src/
├── main.ts                  # 应用入口
├── app.module.ts            # 根模块
│
├── core/                    # 核心服务
│   ├── prisma/              # 数据库服务
│   ├── langchain/           # LangChain 编排
│   ├── llm/                 # LLM 调用
│   ├── event-emitter/       # 事件总线
│   ├── cache/               # 缓存服务
│   └── crypto/              # 加密服务
│
├── common/                  # 公共模块
│   ├── decorators/          # 自定义装饰器
│   ├── filters/             # 异常过滤器
│   ├── guards/              # 认证/授权守卫
│   ├── interceptors/        # 拦截器
│   ├── middleware/           # 中间件
│   └── pipes/               # 管道
│
├── modules/                 # 业务模块
│   ├── auth/                # 认证模块
│   ├── user/                # 用户模块
│   ├── chat/                # 聊天模块
│   ├── agent/               # Agent 模块
│   ├── tool/                # 工具模块
│   └── ...                  # 更多模块
│
├── config/                  # 配置
│   └── env.validation.ts    # 环境变量验证
│
└── health/                  # 健康检查
```

### 请求生命周期

```
客户端请求
    │
    ▼
中间件 (CORS, Rate Limit, Request ID)
    │
    ▼
守卫 (JWT Auth, Roles)
    │
    ▼
拦截器 (Logging, Transform)
    │
    ▼
管道 (Validation)
    │
    ▼
控制器 (Controller)
    │
    ▼
服务 (Service)
    │
    ▼
Prisma (数据库操作)
    │
    ▼
响应返回
```

## 前端架构

### 目录结构

```
apps/web/src/
├── main.tsx                 # 应用入口
├── App.tsx                  # 根组件
├── index.css                # 全局样式
│
├── router/                  # 路由配置
│   └── index.tsx
│
├── pages/                   # 页面组件
│   ├── auth/                # 认证页面
│   ├── chat/                # 聊天页面
│   ├── knowledge/           # 知识库页面
│   └── ...
│
├── components/              # 业务组件
│   ├── layout/              # 布局组件
│   ├── chat/                # 聊天组件
│   ├── agent/               # Agent 组件
│   └── ...
│
├── api/                     # API 客户端
│   ├── client.ts            # Axios 实例
│   ├── auth.ts              # 认证 API
│   ├── chat.ts              # 聊天 API
│   └── ...
│
├── stores/                  # 状态管理
│   ├── authStore.ts         # 认证状态
│   ├── chatStore.ts         # 聊天状态
│   └── ...
│
├── hooks/                   # 自定义 Hooks
│   ├── useApi.ts            # API 调用
│   ├── useSSE.ts            # SSE 流式
│   ├── useChat.ts           # 聊天
│   └── useAuth.ts           # 认证
│
├── lib/                     # 工具函数
│   └── utils.ts
│
└── test/                    # 测试配置
    └── setup.ts
```

### 数据流

```
用户操作
    │
    ▼
React 组件
    │
    ▼
Custom Hooks (useChat, useAuth)
    │
    ├──→ Zustand Store (本地状态)
    │
    └──→ React Query (服务端状态)
            │
            ▼
        API 客户端 (Axios)
            │
            ▼
        后端 API
```

## 数据库设计

### 核心实体关系

```
User (用户)
├── has many Session (会话)
├── has many Agent (智能体)
├── has many Memory (记忆)
├── has many ApiKey (API 密钥)
└── has many OAuthAccount (OAuth 账户)

Session (会话)
├── belongs to User
├── belongs to Agent (可选)
└── has many Message (消息)

Agent (智能体)
├── belongs to User
├── has many Session
└── has many AgentRun (运行记录)

AgentRun (运行记录)
├── belongs to Agent
├── belongs to Session
├── has many AgentStep (步骤)
└── has many ToolCall (工具调用)

KnowledgeBase (知识库)
├── has many Document (文档)
│   └── has many DocumentChunk (文档块，含向量)

Memory (记忆)
└── has many MemoryChunk (记忆块，含向量)
```

## 部署架构

### 开发环境

```
docker-compose.yml
├── postgres (5432)
├── redis (6379)
├── api (4000)
└── web (3000)
```

### 生产环境

```
                    ┌─────────────┐
                    │   Nginx     │
                    │  (80/443)   │
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │                         │
              ▼                         ▼
       ┌─────────────┐          ┌─────────────┐
       │   Web       │          │   API       │
       │  (Nginx)    │          │  (Node.js)  │
       └─────────────┘          └──────┬──────┘
                                       │
                          ┌────────────┼────────────┐
                          │            │            │
                          ▼            ▼            ▼
                   ┌──────────┐ ┌──────────┐ ┌──────────┐
                   │PostgreSQL│ │  Redis   │ │ AI 服务  │
                   └──────────┘ └──────────┘ └──────────┘
```

## 安全设计

### 认证流程

```
1. 用户登录 → 验证邮箱/密码
2. 生成 JWT Token (Access + Refresh)
3. 返回 Token 给前端
4. 前端存储 Token (localStorage)
5. 后续请求携带 Authorization: Bearer <token>
6. 后端验证 Token
7. Token 过期 → 使用 Refresh Token 刷新
```

### 安全措施

- **认证**: JWT + OAuth 2.0 (GitHub/Google)
- **授权**: RBAC 角色控制 (admin/user)
- **加密**: bcrypt 密码哈希, AES-256 敏感数据加密
- **防护**: Helmet 安全头, CORS, CSP, Rate Limiting
- **验证**: 输入验证 (class-validator), SQL 注入防护 (Prisma)

## 性能优化

### 前端

- 代码分割 (React.lazy)
- 路由懒加载
- React Query 缓存
- 图片懒加载

### 后端

- Redis 缓存
- 数据库索引
- 查询优化
- 连接池

### 数据库

- 向量索引 (pgvector)
- 复合索引
- 分页查询
- 软删除

## 监控

### 健康检查

- `/api/health` - 完整健康检查
- `/api/health/ready` - 就绪检查
- `/api/health/live` - 存活检查

### 日志

- 结构化 JSON 日志 (生产环境)
- 彩色可读日志 (开发环境)
- 请求日志 (LoggingInterceptor)
- 错误日志 (AllExceptionsFilter)

### 指标

- 请求响应时间
- 错误率
- 数据库查询时间
- 内存/CPU 使用率
