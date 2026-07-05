# 贡献指南

感谢你对 NEXUS AI Agent 项目的关注！本文档将帮助你了解如何参与项目开发。

## 开发环境

### 前置要求

- Node.js >= 20
- pnpm >= 10
- Docker & Docker Compose
- Git

### 环境搭建

```bash
# 1. 克隆仓库
git clone https://github.com/your-org/split-ai-agent.git
cd split-ai-agent

# 2. 运行设置脚本
./scripts/setup.sh

# 3. 或手动安装
pnpm install
cp .env.example .env
pnpm db:generate

# 4. 启动数据库
docker-compose up -d postgres redis

# 5. 初始化数据库
pnpm db:push

# 6. 启动开发服务器
pnpm dev
```

## 代码规范

### Git 提交规范

项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

**类型 (type):**
- `feat`: 新功能
- `fix`: 修复
- `docs`: 文档
- `style`: 格式（不影响代码运行的变更）
- `refactor`: 重构
- `perf`: 性能优化
- `test`: 测试
- `build`: 构建系统或外部依赖变更
- `ci`: CI 配置
- `chore`: 杂务
- `revert`: 回滚

**作用域 (scope):**
- `api`: 后端 API
- `web`: 前端
- `shared`: 共享包
- `ui`: UI 组件
- `database`: 数据库
- `config`: 配置
- `docker`: Docker
- `ci`: CI/CD
- `deps`: 依赖

**示例:**
```bash
feat(chat): 添加 SSE 流式对话功能
fix(auth): 修复 JWT Token 过期后无法刷新的问题
docs(readme): 更新部署文档
```

### 代码风格

- **TypeScript**: 严格模式
- **缩进**: 2 空格
- **引号**: 单引号
- **分号**: 必须
- **行宽**: 100 字符

项目配置了 ESLint + Prettier，提交代码时会自动检查和格式化。

### 命名规范

- **文件名**: kebab-case (`user.service.ts`)
- **类名**: PascalCase (`UserService`)
- **函数/变量**: camelCase (`getUserById`)
- **常量**: UPPER_SNAKE_CASE (`MAX_FILE_SIZE`)
- **接口**: PascalCase，不加 `I` 前缀 (`User`, `Session`)
- **类型**: PascalCase (`UserRole`, `SessionStatus`)
- **枚举**: PascalCase (`Role`, `RunStatus`)

## 开发流程

### 1. 创建分支

```bash
# 从 main 分支创建功能分支
git checkout main
git pull origin main
git checkout -b feat/your-feature-name
```

**分支命名:**
- `feat/xxx` - 新功能
- `fix/xxx` - 修复
- `docs/xxx` - 文档
- `refactor/xxx` - 重构
- `test/xxx` - 测试

### 2. 开发

```bash
# 启动开发服务器
pnpm dev

# 运行特定应用
pnpm --filter api dev
pnpm --filter web dev
```

### 3. 测试

```bash
# 运行所有测试
pnpm test

# 运行后端测试
pnpm --filter api test

# 运行前端测试
pnpm --filter web test

# 运行 E2E 测试
pnpm --filter web test:e2e

# 查看测试覆盖率
pnpm --filter api test:cov
```

### 4. 代码检查

```bash
# ESLint 检查
pnpm lint

# ESLint 自动修复
pnpm lint:fix

# Prettier 格式化
pnpm format

# TypeScript 类型检查
pnpm type-check
```

### 5. 提交代码

```bash
# 添加文件
git add .

# 提交（会自动运行 commitlint 检查）
git commit -m "feat(chat): 添加 SSE 流式对话功能"

# 推送
git push origin feat/your-feature-name
```

### 6. 创建 Pull Request

1. 在 GitHub 上创建 PR
2. 填写 PR 模板
3. 等待 CI 检查通过
4. 请求代码审查
5. 合并到 main 分支

## PR 规范

### PR 标题

与 commit message 格式一致：

```
feat(chat): 添加 SSE 流式对话功能
```

### PR 描述

```markdown
## 变更说明

简要描述这个 PR 做了什么。

## 变更类型

- [ ] 新功能
- [ ] Bug 修复
- [ ] 文档更新
- [ ] 代码重构
- [ ] 性能优化
- [ ] 测试
- [ ] 其他

## 测试

描述如何测试这些变更。

## 截图（如适用）

添加相关截图。

## 相关 Issue

Closes #123
```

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
└── docs/             # 文档
```

## 常见问题

### Q: 如何添加新的 API 端点？

1. 在 `apps/api/src/modules/xxx/` 创建或编辑 controller
2. 添加 DTO 定义
3. 在 service 中实现业务逻辑
4. 添加 Swagger 装饰器
5. 编写测试

### Q: 如何添加新的前端页面？

1. 在 `apps/web/src/pages/` 创建页面组件
2. 在 `router/index.tsx` 添加路由
3. 如需 API，在 `api/` 目录添加接口
4. 编写测试

### Q: 如何添加新的数据库表？

1. 编辑 `packages/database/prisma/schema.prisma`
2. 运行 `pnpm db:generate` 生成 Prisma Client
3. 运行 `pnpm db:push` 推送变更
4. 或运行 `pnpm db:migrate` 创建迁移

## 获取帮助

- GitHub Issues: 报告 Bug 或提出功能请求
- GitHub Discussions: 讨论和问答
- 文档: 查看 `docs/` 目录

## 许可证

参与贡献即表示你同意你的代码将以 MIT 许可证发布。
