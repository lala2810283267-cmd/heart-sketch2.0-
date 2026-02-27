# Framer Motion 与 MediaPipe 整合经验总结

## 1. 业务场景
在奢侈品、互动展览或者一些高级游戏机应用中，经常需要接入摄像头进行手势互动。本项目中的需求是利用 MediaPipe Hands 追踪食指位置作为“虚拟光标”，在光标悬浮至元素上方时，赋予该元素基于坐标的 3D 偏转视差（Parallax）效果。

## 2. 核心技术难点与方案
- **性能问题**：MediaPipe 每秒输出几十帧数据，如果将坐标保存在 React 的 `useState` 中，会引起极其频繁的组件树重渲染（Re-render），导致严重的卡顿。
- **解耦逻辑**：业务组件（如商品卡片）如何与摄像头采集组件解耦？
- **解决方案**：使用 `framer-motion` 的 `MotionValue` 及其扩展（`useSpring`、`useTransform`）。

## 3. 经验总结与最佳实践

### 3.1 使用 Context 下发 MotionValue
**千万不要在 Context 中下发 state**。对于高频刷新的坐标，应该先在 Provider 层创建 `MotionValue`，然后通过 Context 直接把这个 `MotionValue` 对象的引用传递下去。因为引用的传递不会触发 React 的重渲染。
```javascript
const rawX = useMotionValue(0);
const rawY = useMotionValue(0);
const ringX = useSpring(rawX, { stiffness: 150, damping: 20 });
// 将 ringX 和 ringY 通过 Context.Provider value={{ ringX, ringY }} 分发
```

### 3.2 卡片层级计算 Parallax
在消费这些坐标的组件内部（如本例的 `<LuxuryCard />`），通过 `useTransform` 来进行坐标和旋转角度的映射。
注意：`useTransform` 可以监听多个 `MotionValue` 构成的数组。在判断光标是否在卡片区域内时，需要同时访问 x 和 y 的值。
```javascript
const rotateX = useTransform([ringX, ringY], ([x, y]) => {
  // 1. 判断 (x,y) 是否落在 bounds 内
  if (x < bounds.x || x > bounds.x + bounds.width || y < bounds.y || y > bounds.y + bounds.height) {
    return 0;
  }
  // 2. 根据 y 与 centerY 的距离映射倾斜角度
  const distanceY = y - (bounds.y + bounds.height / 2);
  return -(distanceY / (bounds.height / 2)) * 15;
});
```

### 3.3 MediaPipe 资源动态加载
为了不阻塞应用的初始化渲染速度和减小打包体积，可以采用动态脚本加载方案。在使用 `Promise` 加载完相关的 `camera_utils.js`、`control_utils.js`、`drawing_utils.js` 和 `hands.js` 之后，再进行实例初始化。

### 3.4 虚拟光标点击事件模拟
对于手势动作如“捏合（Pinch）”，只需要计算食指指尖（Landmark 8）和拇指指尖（Landmark 4）之间的几何距离。当距离小于设定阈值（例如归一化坐标系统中的 `0.05`），则视为点击。
使用 `document.elementFromPoint(x, y)` 获取光标所在的 DOM 节点，并派发一个原生的 `click` 事件。如果需要产生交互反馈，可以配合防抖（Debounce）并在该目标元素上播放点击动画（如利用 `setTimeout` 修改元素的 `transform: scale`）。

### 4. 推广应用
这种基于 `MotionValue` 全局分发的模式不仅适用于 MediaPipe，也完美契合：
- 全局鼠标自定义光标交互
- 基于设备陀螺仪（DeviceOrientation）的重力感应视差
- Gamepad 手柄坐标映射等场景

这大大降低了 React UI 树的渲染负担，实现了如丝般顺滑的跨组件 60FPS 动画。
