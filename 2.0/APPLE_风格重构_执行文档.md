# Apple 风格重构 + 游戏化系统 — 执行文档

## 任务概述
将整体设计语言从 Max Mara 奢侈品风格升级为 **Apple 风格**（圆润、毛玻璃、柔和阴影），并注入完整的**游戏化系统**使其成为真正可玩的互动游戏。

## 方案选择
| 方案 | 视觉 | 游戏性 | 风险 | 总分 |
|------|------|--------|------|------|
| A: 全面重构 | 9 | 9 | 4 | **31/40** ✓ |
| B: 渐进优化 | 7 | 5 | 8 | 24/40 |

选择方案 A：全面 Apple 风格重构。

## 修改文件清单

### 1. `src/index.css` — 设计系统 Token 重构
- 新增 Apple Glass 表面变量 (`--glass-bg`, `--glass-blur`, `--glass-border`)
- 新增分层阴影系统 (`--shadow-xs/sm/md/lg/xl/glow`)
- 新增圆角 Token (`--radius-sm/md/lg/xl/2xl/full`)
- 新增 Apple Spring 动画曲线 (`--ease-spring`, `--ease-bounce`)
- 新增游戏色彩 (`--coin-gold`, `--xp-blue`, `--streak-orange`, `--rarity-*`)
- 字体 fallback 增加 `-apple-system, SF Pro Display`

### 2. `src/services/storage.js` — 游戏核心系统
- **金币经济**：初始 120 币，每日签到 +20（连续加成），翻牌免费 3 次/天
- **经验/等级**：翻牌 +10xp，开盒 +25xp，签到 +15xp
- **保底机制**：连续 10 次不出传说，第 11 次保底传说
- **成就系统**：8 个成就（初次翻牌、累计开盒、连续签到等）
- 新增函数：`performDailyLogin`, `performFlip`, `performSurpriseOpen`, `canFlipFree`, `getRemainingFreeFlips`, `canOpenSurprise`, `resetPityCounter`, `checkAchievements`, `calcLevelFromXP`

### 3. `src/App.jsx` — 集成游戏状态
- 新增 `gameState` 全局状态，自动持久化到 localStorage
- 每日签到自动触发 + Toast 通知
- 成就解锁自动检测 + Toast 通知
- 翻牌/开盒操作整合金币系统
- 向子场景传递 `gameState`, `freeFlips` 等

### 4. `src/scenes/HomeScene.jsx` — Apple 风格首页
- **时间问候**：根据当前时间显示不同问候语
- **状态栏**：金币 / 等级(含进度条) / 连续签到天数
- **品牌标识**：精简优雅的 "Gift Exchange · For Us"
- **Apple 磁贴**：毛玻璃背景、大圆角、柔和阴影

### 5. `src/scenes/SurpriseBoxScene.jsx` — 游戏化盲盒
- **金币消耗**：每次 30 币，不足时禁用
- **保底进度条**：可视化保底计数器
- **概率展示栏**：显示各稀有度掉落概率
- **收集统计**：已开启/已收集/各稀有度数量
- **统一 header**：Apple 导航栏风格

### 6. `src/scenes/CardDeckScene.jsx` — 翻牌游戏化
- **免费翻牌计数**：显示今日剩余免费次数
- **统一 header**：返回按钮 + 金币显示
- **Action Pills**：Archive / Curator 模式按钮

### 7. `src/scenes/PartyScene.jsx` — Apple 风格事件
- **统一 header**：返回 + 新增按钮
- **毛玻璃倒计时**：`--glass-bg-heavy` + `backdrop-filter`
- **圆润事件卡**：`--radius-xl` 圆角

### 8. `src/App.css` — 全面 Apple 风格 CSS
- **统一场景头部** `.scene-header`：Apple 导航栏风格
- **毛玻璃按钮** `.back-pill`, `.action-pill`, `.coin-display`
- **Toast 系统** `.toast-notification`：签到/成就弹窗
- **圆角统一**：所有卡片 `--radius-lg`，面板 `--radius-xl`，对话框 `--radius-2xl`
- **阴影层次**：使用 `--shadow-sm/md/lg/xl` 体系
- **响应式**：三档断点 (1200px / 900px / 480px)

## 游戏经济设计

| 行为 | 金币 | 经验 |
|------|------|------|
| 每日签到 | +20~70 | +15 |
| 翻牌(免费) | +5 | +10 |
| 翻牌(付费) | -3 (8支出-5奖励) | +10 |
| 开盲盒 | -30 | +25 |

| 等级 | 所需XP |
|------|--------|
| 1→2 | 100 |
| 2→3 | 200 |
| n→n+1 | n×100 |

## 经验总结
- Apple 设计风格核心：**毛玻璃 + 大圆角 + 多层柔和阴影 + Spring 动画曲线**
- 游戏化系统需要平衡"消费"和"产出"，避免通货膨胀或紧缩
- 保底机制是留存用户的关键——给玩家确定性的期待
- CSS 变量体系化（`--radius-*`, `--shadow-*`, `--glass-*`）能极大提高一致性和可维护性
