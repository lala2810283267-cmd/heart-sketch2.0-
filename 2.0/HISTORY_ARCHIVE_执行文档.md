# Prompt 6：History Ledger 执行文档

## 1. 需求目标
- 新增 React 版 `<HistoryArchive />`，作为高质感“Memory Ledger”历史记录抽屉。
- 在父布局提供 `isArchiveOpen` 控制可见性。
- 使用 `framer-motion` 实现右侧 OffCanvas 抽屉与 backdrop 过渡。
- 归档规则：只显示已兑换卡片（`status === 'redeemed'`），按 `redeemDate` 倒序。

## 2. 方案分析与评分
### 方案 A：纯 CSS 抽屉动画
- 优点：零新增依赖，改动小。
- 风险：动画手感和可维护性一般，不够“buttery-smooth”。
- 评分：**8.4 / 10**

### 方案 B：`framer-motion` 抽屉组件化（已执行）
- 优点：动画流畅、结构清晰、便于后续扩展高级交互动效。
- 风险：新增一个依赖。
- 评分：**9.4 / 10**

## 3. 实施内容
- 安装依赖：`framer-motion`。
- 新增组件：
  - `src/components/OffCanvasDrawer.jsx`
  - `src/components/HistoryArchive.jsx`
- 父布局 `src/App.jsx`：
  - 新增状态：`const [isArchiveOpen, setIsArchiveOpen] = useState(false)`
  - Navbar 新增触发器：`THE ARCHIVE`
  - 接入 `<HistoryArchive isOpen={isArchiveOpen} ... cardData={cards} />`
- 数据与状态标准化：
  - `src/services/storage.js` 将历史 `unlocked` 数据向 `redeemed` 兼容归一。
  - 新增 `redeemDate` 字段，旧数据在有 `date` 时自动补齐 `redeemDate`。
- 兑换逻辑升级：
  - 翻卡时状态从 `locked -> redeemed`，同时记录 `redeemDate`。
- 样式：
  - `src/App.css` 新增 Archive 抽屉、列表项、悬浮微交互（驼色左边线 + 缩略图微放大）。

## 4. 关键实现点对应需求
- 抽屉动效：`x: "100%" -> x: 0`（framer-motion）。
- Backdrop：半透明 + blur。
- 归档计算：
  - `historyItems = cardData.filter(card => card.status === 'redeemed')`
  - `sort((a, b) => new Date(b.redeemDate).getTime() - new Date(a.redeemDate).getTime())`
- 时间格式：`Intl.DateTimeFormat`，输出风格如 `Feb 14, 2026 — 08:30 PM`。
- 视觉语义：
  - 抽屉背景 `#F5F0EA`
  - 标题 Serif（Playfair Display）+ tracking
  - 文本 Espresso 深色

## 5. 验证结果
- `npm run lint`：通过
- `npm run build`：通过

## 6. 经验沉淀
- 对有历史数据迁移的 UI 功能，建议先做“字段归一化”再做新功能展示（本次为 `unlocked -> redeemed` + `redeemDate` 回填），可显著降低线上脏数据影响。
- 右侧抽屉这类高频交互，`framer-motion` 在质感与维护成本上通常优于手写复杂 CSS 过渡，适合长期演进的 React 项目。
