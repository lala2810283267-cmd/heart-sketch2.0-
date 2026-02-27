# Gift Exchange React 版本

当前项目已完成 React 初始化（Vite），并进入组件化阶段1：

- React 入口：`src/App.jsx`
- 业务组件：`src/components/*`
- 存储服务：`src/services/storage.js`
- 旧版备份：`.legacy-backup/index.pre-react.html`
- 兼容页面留档：`public/legacy.html`

## 启动方式

```bash
npm install
npm run dev
```

## 构建检查

```bash
npm run build
```

## 当前能力

- 已迁移核心卡片业务到 React：分组筛选、翻卡、Curator 模式新增/删除、回忆手账日志。
- 已新增 Prompt 6 历史档案：`THE ARCHIVE` 右侧抽屉（framer-motion）与已兑换卡片账本。
- 已完成场景组件化：`Home / Card Deck / Surprise / Party` 全部由 React 场景组件驱动。
- 已加入统一场景过渡层：`SceneTransitionOverlay`。
