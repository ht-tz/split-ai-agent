#!/bin/bash

set -e

echo "🚀 开始设置 SplitAiAgent 项目..."

# 检查依赖
check_dependency() {
  if ! command -v $1 &> /dev/null; then
    echo "❌ 未找到 $1，请先安装"
    exit 1
  fi
  echo "✅ $1 已安装"
}

check_dependency node
check_dependency pnpm
check_dependency docker

# 安装依赖
echo "📦 安装依赖..."
pnpm install

# 复制环境变量文件
if [ ! -f .env ]; then
  echo "📝 创建 .env 文件..."
  cp .env.example .env
  echo "⚠️  请编辑 .env 文件配置环境变量"
fi

# 生成 Prisma Client
echo "🗄️  生成 Prisma Client..."
pnpm db:generate

echo ""
echo "✅ 设置完成！"
echo ""
echo "可用命令："
echo "  pnpm dev          - 启动开发服务器"
echo "  pnpm build        - 构建项目"
echo "  pnpm db:push      - 推送数据库 schema"
echo "  pnpm db:migrate   - 运行数据库迁移"
echo "  pnpm db:seed      - 填充测试数据"
echo ""
echo "Docker 命令："
echo "  docker-compose up -d          - 启动所有服务"
echo "  docker-compose up -d postgres - 仅启动数据库"
echo ""
