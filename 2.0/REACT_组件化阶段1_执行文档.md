# React 组件化阶段1执行文档

## 1. 需求理解
- 继续执行 React 化，不停留在 iframe 兼容层。
- 先迁核心业务：分组筛选、卡片翻转、Curator CRUD、回忆手账、localStorage 持久化。

## 2. 方案分析与评分
### 方案 A（已执行）：先迁核心业务组件
- 内容：`CardGrid`、`GroupTabs`、`CuratorDrawer`、`MemoryPanel` + 存储服务层。
- 优点：改动可控，风险低，能快速看到 React 原生业务闭环。
- 风险：Home/Surprise/Party 场景后续再迁。
- 评分：**9.2 / 10**

### 方案 B：一次性全场景重写
- 内容：把所有 legacy 场景与动画一次性迁完。
- 优点：一步到位。
- 风险：回归点太多，调试成本高。
- 评分：**7.6 / 10**

## 3. 实际改动
- 新增 `src/services/storage.js`：
  - 卡片与历史日志的 localStorage 读写。
  - 分组归一化、卡片标准化、解锁日期格式化。
- 新增组件：
  - `src/components/GroupTabs.jsx`
  - `src/components/CardGrid.jsx`
  - `src/components/CuratorDrawer.jsx`
  - `src/components/MemoryPanel.jsx`
- 重写 `src/App.jsx`：
  - 使用 React state 管理分组、筛选动画态、Curator 模式、删除态、抽屉开关、历史日志。
  - 完成新增/删除/翻卡/切组逻辑与日志联动。
- 重写 `src/App.css`：
  - 复用 Max Mara 视觉语义（驼色、磨砂、轻奢留白）。
  - 覆盖卡片、Tab、抽屉、日志面板样式。

## 4. 验证结果
- `npm run lint`：通过。
- `npm run build`：通过。

## 5. 后续阶段建议
- 阶段2：迁移 Home / Surprise / Party 三个场景为 React 路由或 scene 组件。
- 阶段3：抽离动画与主题 token（CSS variables -> theme module），提升复用性。

## 6. 经验沉淀
- 对“存量静态页转 React”，建议采用“三段式”：
  1) 先工程化（脚手架）  
  2) 再业务组件化（核心路径）  
  3) 最后补齐外围场景与动效  
- 该流程在中大型前端改造中可显著降低回归风险，建议后续同类项目复用。
