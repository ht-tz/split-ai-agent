# SplitAiAgent 项目交接文档

> 生成时间：2026-07-05 14:00
> 项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

---

## 一、项目概述

将 NEXUS AI Agent 从 Next.js 单体架构拆分为前后端分离的 Monorepo 架构。

**技术栈：**

- 前端：Vite 6 + React 19 + React Router v7 + Tailwind CSS 4 + Radix UI + Zustand 5
- 后端：NestJS + Prisma + PostgreSQL + pgvector
- Monorepo：Turborepo + pnpm workspaces
- 部署：Docker + Docker Compose

---

## 二、当前状态

### ✅ 已完成工作

#### 1. 基础架构 (100%)

- Turborepo Monorepo 初始化
- 共享包 (shared, ui, database, config)
- 228 个 TypeScript 文件

#### 2. 后端模块 (18/18)

- AuthModule - JWT + OAuth 认证 ✅
- UserModule - 用户管理 ✅
- ChatModule - SSE 流式对话 ✅ **新实现**
- AgentModule - Agent 运行 ✅
- ToolModule - 工具注册 (含 DALL-E、SerpAPI) ✅ **新实现**
- KnowledgeModule - 知识库 ✅
- MemoryModule - 记忆系统 ✅
- ExperienceModule - 经验案例 ✅
- PromptModule - 提示词 ✅
- ModelConfigModule - 模型配置 ✅
- MultiAgentModule - 多智能体 ✅
- ReasoningModule - 推理 ✅
- LangChainModule - LangGraph 执行 ✅ **新实现**
- EvaluationModule - 模型评估 ✅ **新实现**
- ABTestModule - A/B 测试 ✅
- ExportModule - 导出 ✅
- FileModule - 文件管理 ✅
- PerformanceModule - 性能监控 ✅

#### 3. 核心服务 (7/7)

- PrismaService - 数据库 ✅
- LLMProviderService - LLM 调用 ✅
- LangChainService - AI 编排 ✅
- CacheService - 缓存 ✅
- EventEmitterService - 事件总线 ✅
- CryptoService - 加密 ✅
- DocsService - 文档 ✅

#### 4. 前端页面 (17/17)

- 登录/注册 ✅
- 聊天页面 ✅
- 知识库 ✅
- 记忆系统 ✅
- 提示词 + Playground ✅
- 推理实验 ✅
- LangChain 可视化 ✅
- 协作页面 ✅
- 文档页面 ✅
- 设置页面 ✅
- 用户管理 ✅

#### 5. 前端基础设施

- 30 个业务组件 ✅
- 20 个 API 客户端 ✅
- 8 个 Zustand Store ✅
- 4 个自定义 Hooks ✅

#### 6. 工程化配置

- ESLint + Prettier ✅
- Husky + commitlint ✅
- Jest + Vitest + Playwright ✅
- GitHub Actions CI/CD ✅
- 环境变量验证 (Zod) ✅
- 健康检查端点 ✅
- Docker 多阶段构建 ✅

#### 7. Claude Code Harness

- CLAUDE.md 项目配置 ✅
- .claude/settings.json (Hooks + 权限) ✅
- 7 个 Skills 技能 ✅
- MCP 工具集成 ✅

#### 8. 新实现的功能 (本次会话)

- SSE 流式对话端点 ✅
- OAuth 回调处理 (GitHub/Google) ✅
- LangChain Graph 执行引擎 ✅
- 模型评估系统 ✅
- 邮箱验证服务 ✅
- DALL-E 图片生成工具 ✅
- SerpAPI 网页搜索工具 ✅
- VM 沙箱代码执行 ✅

---

## 三、待完成工作

### 🔴 P0 - RAG 向量检索 (进行中)

**状态：** Agent 正在运行，尚未完成

**需要实现：**

1. 在 `knowledge.service.ts` 中添加向量搜索
2. 注册 `OpenAICompatibleEmbeddingProvider` 到 LLM 模块
3. 实现文档分块和嵌入生成
4. 使用 pgvector 进行相似度搜索

**关键文件：**

- `apps/api/src/modules/knowledge/knowledge.service.ts`
- `apps/api/src/core/llm/providers/embedding/openai-compatible.provider.ts`
- `apps/api/src/core/langchain/rag.ts`

**实现要点：**

```typescript
// 1. 注册 Embedding Provider
// 在 core/llm/llm.module.ts 中添加

// 2. 实现向量搜索
async search(query: string, knowledgeBaseId: string) {
  const embedding = await this.embeddingProvider.embed(query);
  const results = await this.prisma.$queryRaw`
    SELECT * FROM "DocumentChunk"
    WHERE "knowledgeBaseId" = ${knowledgeBaseId}
    ORDER BY embedding <=> ${embedding}::vector
    LIMIT 5
  `;
  return results;
}

// 3. 文档嵌入
async embedDocument(content: string) {
  const chunks = this.splitIntoChunks(content);
  const embeddings = await this.embeddingProvider.embed(chunks);
  // 保存到 DocumentChunk
}
```

---

### 🟡 P1 - 待补充功能

1. **导出功能逻辑** - 实际导出处理
2. **Redis 缓存集成** - 使用 Redis 替代内存缓存

### 🟢 P2 - 增强功能

1. **更多内置工具** - PDF 读取、报告生成等
2. **性能监控数据收集** - 实际指标采集
3. **前端测试用例** - 单元测试和 E2E 测试

---

## 四、启动命令

```bash
# 进入项目目录
cd /Users/tizen/Desktop/AiLearning/splitAiAgent

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 编辑 .env，配置数据库和 API Key

# 启动数据库 (需要 PostgreSQL + pgvector)
brew services start postgresql@17
brew services start redis
psql -U tizen -c "CREATE DATABASE aiagent;"
psql -U tizen -d aiagent -c "CREATE EXTENSION IF NOT EXISTS vector;"

# 推送数据库 Schema
DATABASE_URL="postgresql://tizen:root@localhost:5432/aiagent" pnpm --filter @ai/database db:push --accept-data-loss

# 生成 Prisma Client
pnpm --filter @ai/database db:generate

# 构建后端
pnpm --filter api build

# 启动后端
DATABASE_URL="postgresql://tizen:root@localhost:5432/aiagent" JWT_SECRET="dev-jwt-secret-at-least-32-characters-long" node apps/api/dist/main.js &

# 启动前端
pnpm --filter web dev
```

**访问地址：**

- 前端: http://localhost:3000
- API 文档: http://localhost:4000/api/docs
- 健康检查: http://localhost:4000/api/health

---

## 五、Git 状态

```
f403242 fix(api): 修复运行时依赖注入问题
874503c feat(ci): 补充 Claude Code Harness 完整配置
4a0deb7 fix(types): 修复所有 TypeScript 和 ESLint 错误
a2c0f90 feat(ci): 接入 Claude Code Harness 最佳实践
f8bb791 feat: 初始化 SplitAiAgent 项目
```

**待提交：** 新实现的功能代码（SSE、OAuth、LangChain、评估、工具）

---

## 六、数据库连接

```bash
# PostgreSQL
psql -U tizen -d aiagent
密码: root

# Redis
redis-cli
```

---

## 七、环境变量

```env
DATABASE_URL=postgresql://tizen:root@localhost:5432/aiagent
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-jwt-secret-at-least-32-characters-long-for-split
OPENAI_API_KEY=sk-... (需要配置)
SERP_API_KEY=... (需要配置)
```

---

## 八、注意事项

1. **TypeScript 编译**：当前有少量 ESLint warnings，但不影响运行
2. **import type 问题**：DTO 和 Service 必须使用 `import` 而非 `import type`
3. **pgvector 扩展**：必须安装并启用
4. **Prisma Schema**：修改后需要运行 `db:generate`
5. **Husky 版本**：有 deprecated 警告，可忽略

---

## 九、下一步行动

1. **立即**：等待 RAG Agent 完成，检查实现
2. **然后**：提交所有新功能代码
3. **之后**：运行完整测试验证
4. **最后**：更新 README 和文档
