# 个人开发配置

> 此文件包含个人特定的开发配置，不会提交到 Git

## 开发者信息

- **名称**: 亮
- **邮箱**: tizen@liangdeMacBook-Pro.local
- **GitHub**: (待配置)

## 本地环境

```bash
# 数据库
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aiagent

# Redis (可选)
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=dev-jwt-secret-at-least-32-characters-long

# Node.js
NODE_VERSION=20
PNPM_VERSION=10.10.0
```

## OAuth 配置

### GitHub OAuth

1. 访问 https://github.com/settings/developers
2. 创建新的 OAuth App
3. 设置回调 URL: `http://localhost:4000/api/auth/oauth/github/callback`
4. 将 Client ID 和 Secret 添加到 `.env`

```bash
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

### Google OAuth

1. 访问 https://console.cloud.google.com/apis/credentials
2. 创建 OAuth 2.0 客户端 ID
3. 设置授权回调 URI: `http://localhost:4000/api/auth/oauth/google/callback`
4. 将 Client ID 和 Secret 添加到 `.env`

```bash
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

## 个人偏好

### 代码风格

- 使用中文注释
- 优先使用 const
- 使用箭头函数
- 使用模板字符串

### 编辑器

- VSCode
- Vim 键位
- 自动保存

### 终端

- zsh
- oh-my-zsh

## 快捷命令

```bash
# 启动开发
pnpm dev

# 运行测试
pnpm test

# 代码检查
pnpm lint

# 提交代码
git add . && git commit -m "feat(xxx): 描述"
```

## 本地服务

- 前端: http://localhost:3000
- API: http://localhost:4000
- 数据库: localhost:5432
- Redis: localhost:6379
- Prisma Studio: pnpm db:studio

## 调试技巧

```bash
# 查看日志
docker-compose logs -f api

# 进入容器
docker exec -it aiagent-api sh

# 数据库查询
docker exec -it aiagent-postgres psql -U postgres aiagent
```
