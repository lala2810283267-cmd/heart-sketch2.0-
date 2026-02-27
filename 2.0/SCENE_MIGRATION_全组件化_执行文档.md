# 场景迁移与全组件化执行文档

## 1. 目标
- 完成旧页面多场景（Home / Card Deck / Surprise / Party）的 React 场景化迁移。
- 将场景切换、过渡层、业务模块全部组件化，形成可维护的分层结构。

## 2. 方案分析（含评分）
### 方案 A：分层组件化（本次执行）
- 结构：`scenes/*` 管场景，`components/*` 管业务与通用组件，`services/*` 管数据。
- 优点：风险可控、改动边界清晰、可快速落地“全场景 React 化”。
- 风险：样式仍集中在 `App.css`，后续可再拆模块化样式。
- 评分：**9.3 / 10**

### 方案 B：路由 + 状态库一步到位重构
- 结构：引入 Router + Zustand/Redux 同步重构所有状态。
- 优点：长期架构更完整。
- 风险：本次改动面过大，回归风险与调试成本高。
- 评分：**7.8 / 10**

## 3. 实施结果
### 3.1 场景组件化
- 新增 `src/scenes/HomeScene.jsx`
- 新增 `src/scenes/CardDeckScene.jsx`
- 新增 `src/scenes/PlaceholderScene.jsx`
- 新增 `src/components/SceneTransitionOverlay.jsx`

### 3.2 主控重构
- 重构 `src/App.jsx` 为场景控制器：
  - `currentScene` 管理场景
  - `isTransitioning` 管理转场覆盖层
  - `navigateScene()` 统一切换流程
- CardDeck 业务状态继续由 App 管理并下发到 `CardDeckScene`。

### 3.3 业务组件接入
- `CardDeckScene` 内聚合：
  - `GroupTabs`
  - `CardGrid`
  - `CuratorDrawer`
  - `HistoryArchive`
  - `MemoryPanel`

### 3.4 视觉与交互
- `App.css` 新增场景层样式：
  - `.scene` / `.scene.active`
  - Home 风格化入口 Tile + 品牌标题
  - Placeholder 场景（Surprise/Party）
  - Transition Overlay 过渡层
- 保持 Max Mara 调性：驼色、燕麦色、磨砂与阴影语义。

## 4. 验证结果
- `npm run lint`：通过
- `npm run build`：通过

## 5. 当前组件结构
- `src/scenes/*`：场景层
- `src/components/*`：业务/通用组件层
- `src/services/storage.js`：数据持久化与标准化层

## 6. 经验沉淀
- “场景迁移”优先采用 Scene 层抽象，可避免业务组件被页面流程污染。
- 对存量项目，建议遵循：**先场景壳拆分 -> 再业务组件内聚 -> 最后样式与状态再精细化**。
- 这是高频前端重构模式，后续同类项目可直接复用该分层策略。
