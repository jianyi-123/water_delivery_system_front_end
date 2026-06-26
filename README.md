# 桶装水配送管理系统 - 前端

基于 Vue 3 + Vite + Element Plus 的桶装水配送管理系统前端。

## 技术栈

- **Vue 3.5** （Composition API）
- **Vite 8** （构建工具）
- **Element Plus 2.14** （UI 组件库）
- **Pinia 3** （状态管理）
- **Vue Router 4** （路由）
- **Axios** （HTTP 请求）

## 环境准备

### 1. 安装 Node.js

需要 Node.js 20.19+ 或 22.12+，命令行验证：

```bash
node -v   # 应显示 v20.x.x 或 v22.x.x
npm -v
```

### 2. 安装依赖

```bash
npm install
```

## 快速启动

### 开发模式

```bash
npm run dev
```

默认在 `http://localhost:3000` 启动，API 请求通过 Vite 代理转发到后端 `http://localhost:8080`。

> **前提：** 确保后端服务已在 `8080` 端口运行。

### 生产构建

```bash
npm run build        # 输出到 dist/
npm run preview      # 预览构建结果
```

## 项目结构

```
src/
├── api/              # API 请求模块（按业务拆分）
│   ├── index.js      # Axios 实例 + 拦截器
│   ├── auth.js       # 登录/注册
│   ├── customer.js   # 客户相关
│   ├── order.js      # 订单相关
│   └── ...
├── components/       # 公共组件
├── layouts/          # 布局组件（Admin / Customer）
├── router/           # 路由配置
├── stores/           # Pinia 状态管理
├── styles/           # 全局样式
├── utils/            # 工具函数 / 枚举
├── views/            # 页面视图
│   ├── admin/        # 管理端页面
│   ├── customer/     # 客户端页面
│   └── auth/         # 登录/注册
├── App.vue
└── main.js
```

## VS Code 推荐插件

- **Vue (Official)** — 语法高亮、智能提示
- **ESLint** — 代码检查
- **EditorConfig for VS Code** — 统一编辑器设置

## 后端仓库

后端 Spring Boot 项目位于独立的仓库 `water-delivery-system`。
