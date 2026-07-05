# 继续执行任务的提示词

复制以下内容到新的 Claude Code 窗口：

---

请继续执行 SplitAiAgent 项目的剩余工作：

## 项目位置

/Users/tizen/Desktop/AiLearning/splitAiAgent

## 当前状态

已完成 90% 的功能，详细状态见 HANDOVER.md

## 待完成任务

### 1. 检查 RAG 向量检索实现

检查 knowledge 模块是否已实现向量搜索功能。如果未完成，需要：

- 注册 EmbeddingProvider 到 LLM 模块
- 实现文档分块和嵌入生成
- 使用 pgvector 进行相似度搜索

关键文件：

- apps/api/src/modules/knowledge/knowledge.service.ts
- apps/api/src/core/llm/providers/embedding/openai-compatible.provider.ts

### 2. 修复 TypeScript 编译错误

运行以下命令检查：

```bash
npx tsc --noEmit -p apps/api/tsconfig.json
npx tsc --noEmit -p apps/web/tsconfig.json
```

### 3. 修复 ESLint 错误

运行以下命令检查：

```bash
pnpm lint
```

### 4. 提交代码

```bash
git add -A
git commit -m "feat: 实现 SSE、OAuth、LangChain、评估、工具功能"
```

### 5. 验证功能

```bash
# 启动项目
DATABASE_URL="postgresql://tizen:root@localhost:5432/aiagent" JWT_SECRET="dev-jwt-secret-at-least-32-characters-long" node apps/api/dist/main.js &
pnpm --filter web dev

# 测试 API
curl http://localhost:4000/api/health
curl http://localhost:4000/api/auth/register -X POST -H "Content-Type: application/json" -d '{"email":"test2@example.com","password":"password123"}'
```

### 6. 更新文档

更新 README.md 和 PROJECT_STATUS.md

## 数据库连接

```bash
psql -U tizen -d aiagent
密码: root
```

## 启动命令

```bash
cd /Users/tizen/Desktop/AiLearning/splitAiAgent
pnpm install
pnpm --filter api build
DATABASE_URL="postgresql://tizen:root@localhost:5432/aiagent" JWT_SECRET="dev-jwt-secret-at-least-32-characters-long" node apps/api/dist/main.js &
pnpm --filter web dev
```

---
