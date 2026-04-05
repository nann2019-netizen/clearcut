# ClearCut - AI Image Background Remover

极速 AI 图片去底工具，基于 Cloudflare Workers + Remove.bg API 构建。

## 技术架构

- **前端**：React.js + Tailwind CSS → 部署在 Cloudflare Pages
- **API 代理**：Cloudflare Workers（内存处理，零落盘）
- **AI 引擎**：Remove.bg API

## 核心特性

- ⚡ 极速处理：上传到结果 < 3 秒
- 🔒 隐私安全：图片全程内存流转，不存储任何数据
- 📱 全端适配：手机和电脑均可使用
- 🔑 API Key 存储在 Cloudflare Workers Secret，前端不可见

## 项目结构

```
clearcut/
├── frontend/          # React 前端
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
├── worker/            # Cloudflare Worker 代理
│   ├── src/
│   │   └── index.js
│   └── wrangler.toml
└── README.md
```

## 快速开始

### 1. 配置 Worker

```bash
cd worker
npm install
# 设置 Remove.bg API Key
npx wrangler secret put REMOVE_BG_API_KEY
# 部署 Worker
npx wrangler deploy
```

### 2. 配置前端

```bash
cd frontend
npm install
npm run dev
```

## 数据流

```
用户上传图片
    ↓
前端转为 ArrayBuffer
    ↓
POST → Cloudflare Worker
    ↓
Worker 转发 → Remove.bg API
    ↓
返回抠图结果（内存中流转）
    ↓
前端渲染预览 + 提供下载
```
