# 生产工艺卡管理系统

一个用于管理钢棒/型钢生产工艺卡的 Web 应用，支持在线填单、查询和批量导出打印功能。

## 功能特性

- **在线填单**：录入工艺卡基础信息和19道工序详情
- **列表查询**：支持关键词搜索、日期范围筛选、分页展示
- **批量导出**：可单张或批量导出为 PDF，保持与原纸质单格式一致
- **工序配置化**：工序选项可配置，方便后续调整

## 技术栈

- **前端**：Vue 3 + TypeScript + Element Plus + Vite
- **后端**：Node.js + Express + Sequelize
- **数据库**：MySQL
- **PDF生成**：Puppeteer

## 快速开始

### 1. 环境准备

- Node.js 16+
- MySQL 5.7+

### 2. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 3. 数据库配置

1. 创建数据库：
```bash
mysql -u root -p
source server/src/config/init-db.sql
```

2. 修改数据库连接（如需）：
编辑 `server/src/config/database.js`

### 4. 启动服务

```bash
# 启动后端（端口 3001）
cd server
npm run dev

# 启动前端（端口 3000）
cd client
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
process-card-system/
├── client/              # 前端
│   ├── src/
│   │   ├── api/        # API 接口
│   │   ├── components/ # 组件
│   │   ├── router/     # 路由
│   │   ├── types/      # TypeScript 类型
│   │   ├── utils/      # 工具函数
│   │   └── views/      # 页面视图
│   └── ...
├── server/              # 后端
│   └── src/
│       ├── config/     # 配置
│       ├── models/     # 数据模型
│       ├── routes/     # 路由
│       └── utils/      # 工具函数
└── README.md
```

## 表单字段说明

### 基础信息

- 计划单号、客户代码、接单日期
- 产品名称、材质、交付日期
- 规格、数量、交货状态
- 执行标准、技术要求

### 工艺流程（19道工序）

炼钢、开坯、锯床、修磨、成型、精整、酸洗、热处理、矫直、剥皮、
冷拉、压光、定尺、抛光、倒角、研磨、探伤、终检、包装

每道工序包含：生产部门、特殊特性、工艺选项、质量要求、交付时间、其他要求

## 使用说明

1. **新建工艺卡**：点击"新建工艺卡"按钮，填写基础信息和各工序内容，保存即可
2. **查询**：在列表页可通过关键词、日期范围筛选
3. **编辑/删除**：在列表操作栏进行编辑或删除
4. **导出打印**：单张点击"导出"按钮，批量勾选后点击"批量导出"

## 注意事项

- 首次运行需初始化数据库（执行 init-db.sql）
- 导出功能依赖 Puppeteer，首次使用会自动下载 Chromium
- 如需部署到生产环境，请修改数据库密码等敏感配置
