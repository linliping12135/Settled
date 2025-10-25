# 决策助手 (Settled) - MVP版本

一个帮助用户进行日常决策和重大人生决策的智能辅助软件。

## 项目概述

决策助手是一个基于AI的决策支持系统，旨在帮助用户：
- 快速处理日常琐碎决策
- 为重大人生决策提供深度分析
- 通过意识流界面模拟人类思维过程
- 利用AI技术提供个性化建议

## 技术栈

### 后端
- **Node.js** + Express.js
- **SQLite** 数据库
- **JWT** 身份认证
- **RESTful API** 设计

### 前端
- **React Native** 跨平台移动应用
- **React Navigation** 导航管理
- **React Native Paper** UI组件库
- **Axios** HTTP客户端

### AI集成
- **OpenAI API** (可选)
- 自定义决策分析算法
- 用户偏好学习系统

## 项目结构

```
Settled/
├── server/                 # 后端服务
│   ├── config/            # 数据库配置
│   ├── routes/            # API路由
│   └── index.js           # 服务器入口
├── client/                # 前端应用
│   ├── src/
│   │   ├── screens/       # 页面组件
│   │   ├── navigation/    # 导航配置
│   │   ├── services/     # API服务
│   │   ├── context/      # 状态管理
│   │   └── styles/       # 样式配置
│   └── App.js            # 应用入口
├── data/                  # 数据库文件
├── package.json          # 项目依赖
└── README.md            # 项目说明
```

## 核心功能

### 1. 用户认证
- 用户注册/登录
- JWT token认证
- 用户信息管理

### 2. 决策管理
- 创建决策（标题、描述、分类、优先级）
- 添加选项（优点、缺点分析）
- 决策状态跟踪
- 决策历史记录

### 3. 快速决策
- 简单问题快速回答
- AI建议生成
- 选项自动分析

### 4. AI建议系统
- 基于历史偏好的推荐
- 决策分析报告
- 置信度评估

### 5. 用户界面
- 意识流式设计
- 移动端优化
- 直观的操作流程

## 安装和运行

### 环境要求
- Node.js 16+
- React Native 开发环境
- iOS/Android 模拟器或真机

### 后端设置

1. 安装依赖
```bash
cd Settled
npm install
```

2. 创建环境变量文件
```bash
# 创建 .env 文件
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
DB_PATH=./data/settled.db
```

3. 启动后端服务
```bash
npm run dev
```

### 前端设置

1. 安装依赖
```bash
cd client
npm install
```

2. 启动React Native应用
```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

## API接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 决策接口
- `GET /api/decisions` - 获取决策列表
- `POST /api/decisions` - 创建决策
- `GET /api/decisions/:id` - 获取决策详情
- `PUT /api/decisions/:id` - 更新决策
- `DELETE /api/decisions/:id` - 删除决策
- `POST /api/decisions/:id/select-option` - 选择选项

### AI接口
- `POST /api/ai/suggest` - 获取AI建议
- `POST /api/ai/quick-suggest` - 快速建议
- `POST /api/ai/learn-preference` - 学习用户偏好

## 数据库设计

### 用户表 (users)
- id, username, email, password_hash
- created_at, updated_at

### 决策表 (decisions)
- id, user_id, title, description, category
- priority, status, created_at, decided_at

### 选项表 (options)
- id, decision_id, title, description
- pros, cons, score, is_selected

### 决策历史表 (decision_history)
- id, decision_id, action, details, created_at

### 用户偏好表 (user_preferences)
- id, user_id, category, preference_data
- created_at, updated_at

## 开发计划

### MVP版本 (已完成)
- [x] 基础用户认证
- [x] 决策CRUD操作
- [x] 简单AI建议
- [x] 移动端界面
- [x] 快速决策功能

### 后续版本规划
- [ ] 高级AI分析
- [ ] 决策数据可视化
- [ ] 团队决策支持
- [ ] 决策分享功能
- [ ] 高级个性化推荐

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：
- 项目Issues
- 邮箱联系

---

**注意**: 这是MVP版本，主要用于验证核心功能和用户体验。生产环境部署前请确保：
1. 更换默认的JWT密钥
2. 配置生产数据库
3. 设置适当的错误处理
4. 添加数据备份策略