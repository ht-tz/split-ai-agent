# SplitAiAgent 项目继续开发提示词

> 复制以下提示词到新的 Claude Code 窗口中继续开发

---

## 提示词（直接复制使用）

请继续执行 SplitAiAgent 项目的后续开发工作：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

当前状态：

1. ✅ 后端服务已启动运行在 http://localhost:4000
2. ✅ RAG 向量检索功能已实现
3. ✅ 知识库管理 API 已完成
4. ✅ TypeScript 和 ESLint 错误已修复
5. ✅ 代码已提交到 Git

待完成任务：

1. 配置 OpenAI API Key（RAG 功能需要）
2. 启动前端开发服务器
3. 测试完整功能（知识库、聊天、RAG）
4. 完善导出功能逻辑
5. 实现 Redis 缓存集成

详细状态见 SESSION_HANDOVER.md

启动命令：
cd /Users/tizen/Desktop/AiLearning/splitAiAgent
pnpm install

# 启动前端

pnpm --filter web dev

# 测试后端健康

curl http://localhost:4000/api/health

# 查看 API 文档

open http://localhost:4000/api/docs

请按照 SESSION_HANDOVER.md 中的待办事项继续开发，并更新文档。

---

## 分步骤提示词（如果需要更详细的指导）

### 步骤1：配置环境变量

请帮我配置 SplitAiAgent 项目的环境变量：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

需要配置：

1. OPENAI_API_KEY - 用于 RAG 向量检索功能
2. SERP_API_KEY - 用于网页搜索工具
3. GITHUB_CLIENT_ID 和 GITHUB_CLIENT_SECRET - 用于 GitHub OAuth
4. GOOGLE_CLIENT_ID 和 GOOGLE_CLIENT_SECRET - 用于 Google OAuth

当前 .env 文件位置：/Users/tizen/Desktop/AiLearning/splitAiAgent/.env

请检查 .env 文件，添加缺失的配置项，并验证格式正确。

### 步骤2：启动前端服务

请启动 SplitAiAgent 项目的前端开发服务器：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

启动命令：
cd /Users/tizen/Desktop/AiLearning/splitAiAgent
pnpm --filter web dev

请执行这个命令，并验证前端在 http://localhost:3000 正常运行。

如果遇到错误，请：

1. 检查依赖是否安装完整（pnpm install）
2. 查看错误日志
3. 修复问题后重新启动

### 步骤3：功能测试

请测试 SplitAiAgent 项目的各项功能：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

测试项目：

1. 后端健康检查 - curl http://localhost:4000/api/health
2. API 文档访问 - http://localhost:4000/api/docs
3. 前端页面访问 - http://localhost:3000
4. 知识库功能 - 上传文档、创建知识库
5. 聊天功能 - 发送消息、接收回复
6. RAG 功能 - 基于知识库的问答

测试命令：

# 健康检查

curl -s http://localhost:4000/api/health | jq .

# 查看 API 端点

curl -s http://localhost:4000/api/docs | head -20

# 测试聊天 API（需要先登录获取 token）

curl -X POST http://localhost:4000/api/chat \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_TOKEN" \
-d '{"message": "Hello"}'

请执行这些测试，并报告结果。如果发现问题，请修复并重新测试。

### 步骤4：完善导出功能

请完善 SplitAiAgent 项目的导出功能：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

当前状态：

- ExportModule 已创建，但导出逻辑需要完善
- 需要实现实际的导出处理

任务：

1. 检查现有导出代码：apps/api/src/modules/export/
2. 实现导出格式：JSON、CSV、Markdown
3. 添加导出 API 端点
4. 编写导出功能的测试用例
5. 更新 API 文档

请实现这些功能，并添加相应的 API 端点和测试。

### 步骤5：Redis 缓存集成

请为 SplitAiAgent 项目集成 Redis 缓存：

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

当前状态：

- 项目已配置 Redis 连接（REDIS_URL=redis://localhost:6379）
- 需要实现实际的缓存逻辑

任务：

1. 检查 Redis 连接配置
2. 实现缓存服务：apps/api/src/core/cache/
3. 添加缓存装饰器或拦截器
4. 在常用查询中应用缓存
5. 编写缓存功能的测试用例

请实现这些功能，并在关键 API 中添加缓存支持。

---

## 快速开始提示词（最简洁版本）

继续开发 SplitAiAgent 项目。详细状态见 SESSION_HANDOVER.md。

项目位置：/Users/tizen/Desktop/AiLearning/splitAiAgent

当前状态：后端已启动，RAG 功能已实现，待测试和优化。

请：

1. 启动前端
2. 测试功能
3. 完善导出和缓存
4. 更新文档

---

## 使用说明

1. **复制提示词**：选择适合你需求的提示词版本
2. **打开新窗口**：在 Claude Code 中新建对话
3. **粘贴提示词**：将提示词粘贴到新窗口
4. **继续开发**：Claude 会根据提示词继续项目开发

## 注意事项

- 确保后端服务正在运行（http://localhost:4000）
- 配置必要的环境变量（特别是 OPENAI_API_KEY）
- 如果遇到问题，查看 SESSION_HANDOVER.md 获取详细状态
- 提示词中的路径和命令需要根据实际情况调整

---

**祝开发顺利！** 🚀
