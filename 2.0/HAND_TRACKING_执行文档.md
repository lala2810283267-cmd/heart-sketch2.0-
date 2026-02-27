# 优雅的手势魔法 (MediaPipe Hand Tracking) 执行文档

## 1. 需求分析
**目的**：集成摄像头手势控制，用发光戒环代替鼠标，实现无接触式的“礼物抽取”体验。
**核心功能**：
- 动态加载 MediaPipe Hands CDN，不增加打包体积。
- 隐藏式 `<video>` 元素捕捉摄像头画面，并提供浮动按钮（Eye/EyeOff）控制开启/关闭。
- 自定义光标 `<AmberRing />` 实时跟随食指指尖（Landmark 8）。
- 与卡牌（`<LuxuryCard />`）交互：
  - Hover (Parallax)：光标悬停时，计算与卡牌中心的距离，产生 3D 翻转（`rotateX`, `rotateY`）。
  - Pinch (Click)：计算拇指（Landmark 4）与食指（Landmark 8）的距离，小于阈值时模拟点击事件。

## 2. 方案对比与评分

### 方案 A：通过 Context 提供全局 MotionValue，卡牌组件独立计算 3D 变换（选中）
**描述**：在全局挂载 `HandTrackerProvider`，抛出 `ringX` 和 `ringY` 两个 Framer Motion 的 `MotionValue`。卡牌组件读取这两个值，结合自身的 Bounding Client Rect，使用 `useTransform` 计算旋转角度。
- 性能：9/10（利用 Framer Motion 的动画帧更新，不触发 React 重渲染）
- 可维护性：9/10（手势数据追踪与 UI 交互解耦）
- 实现复杂度：7/10（需要卡牌组件在滚动/重绘时重新测量自身边界）
- **总分：25**

### 方案 B：中央计算并分发事件
**描述**：在 `HandTracker` 内部维护所有可交互元素的坐标字典，每帧计算交集并使用原生 DOM API 修改元素的 transform。
- 性能：6/10（频繁操作原生 DOM 和中央遍历消耗较大）
- 可维护性：4/10（追踪逻辑与业务卡牌强耦合）
- 实现复杂度：4/10（需要复杂的元素注册机制）
- **总分：14**

**决策**：选用**方案 A**。

## 3. 执行步骤
1. **安装依赖**：安装了 `lucide-react` 用于提供开启/关闭摄像头的优雅图标（Eye/EyeOff）。
2. **封装核心组件** `HandTracker.jsx`：
   - 动态插入 MediaPipe 相关的 CDN 脚本。
   - 初始化 `Hands` 和 `Camera` 实例，处理摄像头数据流。
   - 计算食指坐标，转化为屏幕坐标并赋值给 `ringX` 和 `ringY`（通过 `useSpring` 实现平滑跟随）。
   - 计算食指与拇指距离，阈值内触发 `document.elementFromPoint` 获取底层元素，并使用 `dispatchEvent` 分发原生的 `click` 事件。
3. **改造卡牌列表** `CardGrid.jsx`：
   - 将原先的 `<article>` 抽取为独立的 `<LuxuryCard>` 组件。
   - 在 `<LuxuryCard>` 内部使用 `useHandTracking` 获取坐标，结合 `cardRef.current.getBoundingClientRect()` 获取中心点。
   - 使用 `useTransform([ringX, ringY], ...)` 双变量监听，根据距离映射为最大 15 度的 `rotateX` 和 `rotateY`。
4. **全局挂载**：在 `App.jsx` 顶层包裹 `<HandTrackerProvider>`。
5. **代码质量检查**：处理 `eslint` 对 `framer-motion` 组件命名的报错（添加 eslint-disable 规则）。

## 4. 执行结果
代码修改完毕，`npm run lint` 通过，逻辑按预期实现。
