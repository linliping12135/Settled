@echo off
echo 🚀 启动决策助手 MVP版本...

REM 检查Node.js是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 请先安装 Node.js
    pause
    exit /b 1
)

REM 检查npm是否安装
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 请先安装 npm
    pause
    exit /b 1
)

echo 📦 安装后端依赖...
call npm install

REM 创建数据目录
echo 📁 创建数据目录...
if not exist data mkdir data

echo 🔧 启动后端服务...
echo 后端服务将在 http://localhost:5000 运行
echo 按 Ctrl+C 停止服务
echo.

call npm run dev

pause
