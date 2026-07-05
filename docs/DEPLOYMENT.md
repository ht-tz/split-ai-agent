# 部署指南

本文档描述如何部署 NEXUS AI Agent 项目到不同环境。

## 前置要求

- Docker >= 24.0
- Docker Compose >= 2.0
- 域名和 SSL 证书（生产环境）
- AI 服务 API Key（OpenAI/Anthropic/DeepSeek）

## 快速开始（本地开发）

```bash
# 1. 克隆项目
git clone https://github.com/your-org/split-ai-agent.git
cd split-ai-agent

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入必要的配置

# 3. 启动所有服务
docker-compose up -d

# 4. 访问应用
# 前端: http://localhost:3000
# API: http://localhost:4000
# API 文档: http://localhost:4000/api/docs
```

## 生产环境部署

### 1. 服务器准备

```bash
# 安装 Docker
curl -fsSL https://get.docker.com | sh

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 创建项目目录
mkdir -p /opt/aiagent
cd /opt/aiagent
```

### 2. 配置环境变量

创建 `.env` 文件：

```bash
# 数据库
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<strong-password>
POSTGRES_DB=aiagent

# Redis
REDIS_PASSWORD=<strong-password>

# JWT
JWT_SECRET=<at-least-32-characters>

# AI Providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
DEEPSEEK_API_KEY=sk-...

# 应用配置
APP_URL=https://your-domain.com
API_URL=https://api.your-domain.com

# OAuth (可选)
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### 3. 使用 Docker Compose 部署

```bash
# 拉取代码
git clone https://github.com/your-org/split-ai-agent.git
cd split-ai-agent

# 复制环境变量
cp .env.example .env
# 编辑 .env

# 启动生产环境
docker-compose -f docker/docker-compose.prod.yml up -d

# 查看日志
docker-compose -f docker/docker-compose.prod.yml logs -f

# 检查状态
docker-compose -f docker/docker-compose.prod.yml ps
```

### 4. Nginx 反向代理配置

```nginx
# /etc/nginx/sites-available/aiagent
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # 前端
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api/ {
        proxy_pass http://localhost:4000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # SSE 支持
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 86400s;
    }
}
```

```bash
# 启用站点
sudo ln -s /etc/nginx/sites-available/aiagent /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5. SSL 证书

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com -d api.your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

## CI/CD 部署

### GitHub Actions

项目配置了 GitHub Actions 自动部署：

1. **推送到 main 分支** → 部署到 Staging
2. **创建版本标签 (v*)** → 部署到 Production

配置 GitHub Secrets：

```bash
DOCKER_USERNAME      # Docker Hub 用户名
DOCKER_PASSWORD      # Docker Hub 密码
STAGING_HOST         # Staging 服务器地址
STAGING_SSH_KEY      # Staging SSH 私钥
PRODUCTION_HOST      # Production 服务器地址
PRODUCTION_SSH_KEY   # Production SSH 私钥
```

### 手动部署

```bash
# 构建镜像
docker-compose -f docker/docker-compose.prod.yml build

# 推送镜像
docker push your-username/aiagent-api:latest
docker push your-username/aiagent-web:latest

# 在服务器上拉取并启动
ssh user@server "cd /opt/aiagent && docker-compose -f docker/docker-compose.prod.yml pull && docker-compose -f docker/docker-compose.prod.yml up -d"
```

## 数据库管理

### 备份

```bash
# 手动备份
docker exec aiagent-postgres pg_dump -U postgres aiagent > backup_$(date +%Y%m%d_%H%M%S).sql

# 自动备份脚本
cat > /opt/aiagent/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups/postgres"
mkdir -p $BACKUP_DIR
docker exec aiagent-postgres pg_dump -U postgres aiagent | gzip > "$BACKUP_DIR/aiagent_$(date +%Y%m%d_%H%M%S).sql.gz"
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
EOF

chmod +x /opt/aiagent/backup.sh

# 添加到 crontab
echo "0 2 * * * /opt/aiagent/backup.sh" | crontab -
```

### 恢复

```bash
# 恢复备份
gunzip < backup.sql.gz | docker exec -i aiagent-postgres psql -U postgres aiagent
```

### 迁移

```bash
# 运行迁移
docker exec aiagent-api npx prisma migrate deploy

# 或本地运行
pnpm db:migrate
```

## 监控

### 健康检查

```bash
# 检查 API 健康状态
curl http://localhost:4000/api/health

# 检查就绪状态
curl http://localhost:4000/api/health/ready

# 检查存活状态
curl http://localhost:4000/api/health/live
```

### 日志查看

```bash
# 查看所有日志
docker-compose -f docker/docker-compose.prod.yml logs -f

# 查看特定服务日志
docker-compose -f docker/docker-compose.prod.yml logs -f api

# 查看最近 100 行日志
docker-compose -f docker/docker-compose.prod.yml logs --tail 100 api
```

### 资源监控

```bash
# 查看容器资源使用
docker stats

# 查看磁盘使用
df -h

# 查看内存使用
free -h
```

## 故障排查

### 常见问题

**1. 数据库连接失败**
```bash
# 检查数据库是否运行
docker-compose ps postgres

# 检查数据库日志
docker-compose logs postgres

# 测试连接
docker exec -it aiagent-postgres psql -U postgres -c "SELECT 1"
```

**2. API 启动失败**
```bash
# 检查 API 日志
docker-compose logs api

# 检查环境变量
docker exec aiagent-api env | grep DATABASE_URL
```

**3. 前端无法访问 API**
```bash
# 检查 CORS 配置
curl -I -X OPTIONS http://localhost:4000/api/health

# 检查网络连接
docker exec aiagent-web wget -qO- http://aiagent-api:4000/api/health
```

### 性能问题

```bash
# 查看慢查询
docker exec aiagent-postgres psql -U postgres -c "
SELECT query, calls, mean_exec_time, total_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
"

# 查看连接数
docker exec aiagent-postgres psql -U postgres -c "
SELECT count(*) FROM pg_stat_activity;
"
```

## 回滚

```bash
# 回滚到上一个版本
git checkout v1.0.0
docker-compose -f docker/docker-compose.prod.yml build
docker-compose -f docker/docker-compose.prod.yml up -d

# 回滚数据库迁移
docker exec aiagent-api npx prisma migrate resolve --rolled-back
```

## 更新

```bash
# 拉取最新代码
git pull origin main

# 重新构建
docker-compose -f docker/docker-compose.prod.yml build

# 更新数据库
docker exec aiagent-api npx prisma migrate deploy

# 重启服务
docker-compose -f docker/docker-compose.prod.yml up -d
```

## 安全建议

1. **使用强密码**: 数据库、Redis、JWT Secret
2. **限制访问**: 防火墙只开放必要端口
3. **定期更新**: 保持 Docker 镜像和依赖更新
4. **监控日志**: 定期检查异常日志
5. **备份数据**: 定期备份数据库
6. **使用 HTTPS**: 生产环境必须使用 SSL
7. **限制 CORS**: 只允许信任的域名
