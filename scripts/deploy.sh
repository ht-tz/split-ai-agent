#!/bin/bash

set -e

echo "🚀 开始部署 SplitAiAgent..."

# 检查 Docker
if ! command -v docker &> /dev/null; then
  echo "❌ 未找到 Docker，请先安装"
  exit 1
fi

# 构建 Docker 镜像
echo "🔨 构建 Docker 镜像..."
docker-compose -f docker/docker-compose.prod.yml build

# 启动服务
echo "🚀 启动服务..."
docker-compose -f docker/docker-compose.prod.yml up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "📊 服务状态："
docker-compose -f docker/docker-compose.prod.yml ps

echo ""
echo "✅ 部署完成！"
echo ""
echo "服务访问地址："
echo "  前端: http://localhost"
echo "  API:  http://localhost/api"
echo "  文档: http://localhost/api/docs"
echo ""
echo "常用命令："
echo "  docker-compose -f docker/docker-compose.prod.yml logs -f  - 查看日志"
echo "  docker-compose -f docker/docker-compose.prod.yml down     - 停止服务"
echo "  docker-compose -f docker/docker-compose.prod.yml restart  - 重启服务"
