# ============================================
# 构建阶段
# ============================================
FROM node:26-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# 复制依赖文件
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/ui/package.json ./packages/ui/
COPY packages/shared/package.json ./packages/shared/
COPY apps/web/package.json ./apps/web/

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY packages/ ./packages/
COPY apps/web/ ./apps/web/
COPY turbo.json ./

# 构建
RUN pnpm --filter @ai/ui build && \
    pnpm --filter @ai/shared build && \
    pnpm --filter web build

# ============================================
# 生产阶段 - Nginx
# ============================================
FROM nginx:alpine AS runner

# 安装 wget 用于健康检查
RUN apk add --no-cache wget

# 复制构建产物
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY docker/nginx/web.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
