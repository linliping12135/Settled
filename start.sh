#!/bin/bash

# 决策助手启动脚本

echo "🚀 启动决策助手 MVP版本..."

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 请先安装 Node.js"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 请先安装 npm"
    exit 1
fi

# 安装后端依赖
echo "📦 安装后端依赖..."
npm install

# 创建数据目录
echo "📁 创建数据目录..."
mkdir -p data

# 启动后端服务
echo "🔧 启动后端服务..."
npm run dev &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 检查后端是否启动成功
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✅ 后端服务启动成功"
else
    echo "⚠️  后端服务可能未完全启动，请检查端口5000是否被占用"
fi

echo ""
echo "🎉 决策助手已启动！"
echo "📱 前端: React Native应用"
echo "🔧 后端: http://localhost:5000"
echo ""
echo "💡 提示:"
echo "   - 使用 'npm run client' 启动前端"
echo "   - 使用 'npm run server' 仅启动后端"
echo "   - 使用 Ctrl+C 停止服务"
echo ""

# 保持脚本运行
wait $BACKEND_PID
