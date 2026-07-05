# Debugging Skill

调试和故障排查。

## 使用方式

当用户遇到问题需要调试时，执行相应排查步骤。

## 常见问题排查

### 1. 数据库连接失败

```bash
# 检查数据库状态
docker-compose ps postgres

# 查看数据库日志
docker-compose logs postgres

# 测试连接
docker exec -it aiagent-postgres psql -U postgres -c "SELECT 1"

# 检查环境变量
echo $DATABASE_URL
```

### 2. API 启动失败

```bash
# 查看 API 日志
docker-compose logs api

# 检查端口占用
lsof -i :4000

# 检查 TypeScript 错误
npx tsc --noEmit -p apps/api/tsconfig.json
```

### 3. 前端无法访问

```bash
# 检查前端状态
docker-compose ps web

# 检查 Nginx 配置
docker exec aiagent-web nginx -t

# 检查构建产物
ls -la apps/web/dist/
```

### 4. 依赖安装失败

```bash
# 清理缓存
pnpm store prune

# 删除 node_modules
rm -rf node_modules

# 重新安装
pnpm install
```

### 5. Prisma 错误

```bash
# 重新生成 Client
pnpm db:generate

# 重置数据库
pnpm db:push --force-reset

# 查看 Prisma 日志
DEBUG="prisma:*" pnpm db:push
```

## 调试工具

### Node.js 调试

```bash
# 后端调试
cd apps/api
node --inspect dist/main.js

# 或使用 NestJS
nest start --debug
```

### 数据库调试

```bash
# 查看慢查询
docker exec aiagent-postgres psql -U postgres -c "
SELECT query, calls, mean_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;"

# 查看连接数
docker exec aiagent-postgres psql -U postgres -c "
SELECT count(*) FROM pg_stat_activity;"
```

### 网络调试

```bash
# 测试 API
curl -v http://localhost:4000/api/health

# 测试数据库连接
telnet localhost 5432

# 测试 Redis
redis-cli ping
```

## 日志查看

```bash
# 应用日志
docker-compose logs -f api

# 数据库日志
docker-compose logs -f postgres

# 所有日志
docker-compose logs -f
```

## 性能分析

```bash
# CPU 分析
node --prof apps/api/dist/main.js

# 内存分析
node --heapprod apps/api/dist/main.js

# 数据库分析
EXPLAIN ANALYZE SELECT * FROM "Message" WHERE "sessionId" = 'xxx';
```
