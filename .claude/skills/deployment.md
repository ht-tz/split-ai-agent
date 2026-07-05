# Deployment Skill

部署操作和环境管理。

## 使用方式

当用户需要部署或管理环境时，执行相应操作。

## 部署方式

### 1. Docker 本地部署

```bash
# 启动所有服务
docker-compose up -d

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 2. Docker 生产部署

```bash
# 使用生产配置
docker-compose -f docker/docker-compose.prod.yml up -d

# 重新构建
docker-compose -f docker/docker-compose.prod.yml build

# 重启服务
docker-compose -f docker/docker-compose.prod.yml restart
```

### 3. 手动部署

```bash
# 构建项目
pnpm build

# 启动后端
cd apps/api && node dist/main.js

# 启动前端 (Nginx 托管)
cp -r apps/web/dist /var/www/html
```

## 环境变量

### 必需变量

```bash
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...
```

### 可选变量

```bash
REDIS_URL=redis://...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

## 健康检查

```bash
# API 健康检查
curl http://localhost:4000/api/health

# 就绪检查
curl http://localhost:4000/api/health/ready

# 存活检查
curl http://localhost:4000/api/health/live
```

## 回滚操作

```bash
# 回滚代码
git checkout v1.0.0

# 回滚数据库
docker exec aiagent-api npx prisma migrate resolve --rolled-back
```

## 监控

```bash
# 查看容器资源
docker stats

# 查看日志
docker-compose logs -f api

# 查看数据库连接
docker exec aiagent-postgres psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"
```
