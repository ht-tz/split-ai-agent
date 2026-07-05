#!/bin/bash

set -e

echo "🔨 开始构建 SplitAiAgent..."

# 清理旧的构建产物
echo "🧹 清理构建产物..."
pnpm clean

# 构建所有包
echo "📦 构建共享包..."
pnpm --filter @ai/database build
pnpm --filter @ai/shared build
pnpm --filter @ai/ui build
pnpm --filter @ai/config build

# 构建应用
echo "🚀 构建应用..."
pnpm build

echo ""
echo "✅ 构建完成！"
echo ""
echo "构建产物位置："
echo "  apps/web/dist   - 前端静态文件"
echo "  apps/api/dist   - 后端代码"
