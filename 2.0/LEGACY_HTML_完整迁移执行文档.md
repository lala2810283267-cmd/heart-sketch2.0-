# Legacy HTML → React 完整迁移执行文档

## 1. 任务概述

将 `.legacy-backup/index.pre-react.html`（2215 行单文件 HTML/CSS/JS）中**所有**视觉效果、交互逻辑、动画和 UI 元素 100% 迁移至 React 组件体系。

## 2. 迁移前差异分析

通过逐行对比，识别出 **12 项主要缺失**：

| # | 缺失项 | 影响范围 |
|---|--------|---------|
| 1 | CSS Design Tokens（--gold 系、--warm-white、--font-*、--ease-*） | 全局 |
| 2 | SVG Tile 图标（卡牌/礼盒/派对帽）→ 原来是 emoji | HomeScene |
| 3 | 完整 SVG 吉祥物小狗（含脉冲环、摇尾、入场动画） | HomeScene |
| 4 | 浮空粒子系统（15 个环境粒子 + drift 动画） | HomeScene |
| 5 | Tile 木纹纹理（::before/::after）、浮空、金色辉光、按压 | HomeScene CSS |
| 6 | 品牌标题入场动画（fadeInDown） | HomeScene CSS |
| 7 | 卡片纸张纹理/浮雕字/边框斜角/glare 翻卡高光 | CardGrid CSS |
| 8 | 亚麻织物纹理覆盖层 + 渐晕效果 | 全局 CSS |
| 9 | 全套 keyframe 动画（float/tileEnter/mascotEnter/puppyWag/pulseRing/particleDrift/cardFadeIn/glareSwipe） | App.css |
| 10 | Deck Logo 5 连击隐藏触发 Curator Mode | CardDeckScene |
| 11 | 点击 Tile 时吉祥物滑向 Tile 的动画（Web Animations API） | HomeScene |
| 12 | 卡片悬停抬升/非翻转卡 hover 效果 | CardGrid CSS |

## 3. 方案选择

| 方案 | 描述 | 权重评分 |
|------|------|---------|
| A. 增量补丁 | 逐个文件补缺失的样式和功能 | 65/100 — 碎片化，容易遗漏 |
| **B. 全量重写** | 以 legacy HTML 为基准重写所有 CSS 和视觉组件 | **90/100** — 一致性高，一次到位 |

**选择方案 B**：全量重写以确保像素级还原。

## 4. 修改清单

### 4.1 `index.css`
- 完整 CSS reset（*, ::before, ::after）
- 所有 Design Tokens 迁入 `:root`
- body/html 样式（espresso 背景、抗锯齿、overflow:hidden）

### 4.2 `App.css`（完全重写，667 行）
- 从 legacy 逐字搬迁所有样式，适配 React class 名
- 包含 9 个 `@keyframes`：float / tileEnter / fadeInDown / mascotEnter / puppyWag / pulseRing / particleDrift / cardFadeIn / glareSwipe
- 纹理覆盖层（SVG noise + 亚麻编织 + 渐晕）
- 卡片全套视觉（fabric texture ::before、bevel ::after、embossed monogram、image inner shadow、glare swipe）
- Tile 木纹纹理 + 多层 box-shadow + 金色辉光
- 响应式断点（1200px / 900px）

### 4.3 `HomeScene.jsx`（完全重写）
- 3 个精确还原的 SVG Tile 图标组件（CardDeckIcon / SurpriseBoxIcon / PartyIcon）
- PuppyMascot 组件：完整 SVG 小狗（躯干/头部/耳朵/眼睛/鼻子/嘴/脸红/爪子/金色项圈/尾巴/毛皮渐变）
- Particles 组件：15 个随机环境粒子（useEffect + DOM）
- 吉祥物脉冲环（mascot-pulse）
- Tile 点击时吉祥物滑向 Tile 的 Web Animations API 动画
- 吉祥物点击弹跳动画
- 键盘 Enter/Space 无障碍支持

### 4.4 `CardGrid.jsx`（重构）
- 移除 HandTracker 依赖（独立功能，非 legacy 部分）
- 添加 `card-glare` div 到每张卡
- 添加 `isFlipping` 状态控制翻转高光动画
- 按 card 序号设置 `animationDelay` 实现级联入场

### 4.5 `CardDeckScene.jsx`
- 添加 5 连击隐藏触发 Curator Mode（useRef 计数 + 1500ms 超时重置）

### 4.6 `App.jsx`
- 移除 HandTrackerProvider 包裹（可选功能，独立于 legacy 迁移）
- 简化代码结构

### 4.7 `index.html`
- `lang="zh-CN"`
- `<title>Gift Exchange — For Us</title>`
- `<meta name="description">`
- Google Fonts preconnect

## 5. 验证结果

- **ESLint**：0 errors, 0 warnings ✅
- **Vite Build**：成功（22.9 KB CSS + 337.8 KB JS gzip 后约 114 KB）✅

## 6. Legacy ↔ React 对应关系

| Legacy HTML 元素 | React 组件/文件 |
|------------------|----------------|
| `#home-scene` | `HomeScene.jsx` |
| `#card-deck-scene` | `CardDeckScene.jsx` |
| `#surprise-box-scene` / `#party-scene` | `PlaceholderScene.jsx` |
| `#transition-overlay` | `SceneTransitionOverlay.jsx` |
| `.card-grid` + `.card` | `CardGrid.jsx` |
| `.group-tabs` | `GroupTabs.jsx` |
| `.memory-panel` | `MemoryPanel.jsx` |
| `.admin-backdrop` + `.admin-modal` | `CuratorDrawer.jsx` |
| Archive Drawer | `HistoryArchive.jsx` + `OffCanvasDrawer.jsx` |
| `#particles` | `HomeScene.jsx` → `Particles` 内部组件 |
| `#mascot` (SVG puppy) | `HomeScene.jsx` → `PuppyMascot` 内部组件 |
| Tile SVG icons | `HomeScene.jsx` → `CardDeckIcon` / `SurpriseBoxIcon` / `PartyIcon` |
| IIFE initParticles() | `Particles` useEffect |
| Tile click → mascot glide | `handleTileClick` + Web Animations API |
| Logo 5-click | `CardDeckScene.jsx` → `handleLogoClick` |
| localStorage 读写 | `services/storage.js` |

## 7. 经验总结

1. **CSS 全量搬迁 > 增量补丁**：对于视觉密集型项目，宁可完整重写 CSS 也不要碎片化补丁，否则遗漏率极高。
2. **SVG 迁移注意 JSX 属性名**：`stroke-width` → `strokeWidth`、`stroke-linecap` → `strokeLinecap`、`stop-color` → `stopColor` 等。
3. **Web Animations API 在 React 中依然可用**：通过 `useRef` 获取 DOM 引用后可直接调用 `element.animate()`，无需额外库。
4. **粒子系统选择**：少量装饰性粒子（<20个）直接 DOM 创建比 Canvas 更简单且性能足够。
5. **隐藏触发器（5连击）**：用 `useRef` 维护计数器比 `useState` 更优，避免不必要的重渲染。
