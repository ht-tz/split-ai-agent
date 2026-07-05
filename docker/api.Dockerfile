# ============================================
# 构建阶段
# ============================================
FROM node:26-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# 复制依赖文件（利用 Docker 缓存层）
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/database/package.json ./packages/database/
COPY packages/shared/package.json ./packages/shared/
COPY packages/config/package.json ./packages/config/
COPY apps/api/package.json ./apps/api/

# 安装所有依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/
COPY turbo.json ./

# 构建共享包和后端
RUN pnpm --filter @ai/database build && \
    pnpm --filter @ai/shared build && \
    pnpm --filter @ai/config build && \
    pnpm --filter api build

# ============================================
# 生产阶段
# ============================================
FROM node:26-alpine AS runner

WORKDIR /app

# 安装必要工具
RUN apk add --no-cache wget

# 创建非 root 用户
RUN addgroup --system --gid 1001 nestjs && \
    adduser --system --uid 1001 nestjs

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@10.10.0 --activate

# 复制依赖文件
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/database/package.json ./packages/database/
COPY packages/shared/package.json ./packages/shared/
COPY packages/config/package.json ./packages/config/
COPY apps/api/package.json ./apps/api/

# 安装生产依赖
RUN pnpm install --frozen-lockfile --prod

# 复制构建产物
COPY --from=builder --chown=nestjs:nestjs /app/apps/api/dist ./dist
COPY --from=builder --chown=nestjs:nestjs /app/packages/database/prisma ./prisma

# 生成 Prisma Client
RUN npx prisma generate

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=4000

# 切换用户
USER nestjs

# 暴露端口
EXPOSE 4000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/api/health/live || exit 1

# 启动命令
CMD ["node", "dist/main.js"]
