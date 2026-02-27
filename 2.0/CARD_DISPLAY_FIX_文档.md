# 卡牌不显示问题修复文档

## 问题描述
卡牌集页面分组 tabs 正常显示，但卡牌区域为空白，无法看到任何卡牌。

## 根因分析
`personId` 不匹配问题。卡牌通过 `personId` 字段关联到具体人物：
```js
const personCards = cards.filter(c => c.personId === currentPersonId)
```

当以下情况发生时，`personCards` 会为空：
1. **用户创建了新人物** → `currentPersonId` 更新为新 UUID，但种子卡牌的 `personId` 仍为 'p1'
2. **数据版本升级触发重建** → 卡牌被重建为 `personId: 'p1'`，但 `currentPersonId` 仍是旧值
3. **HMR 热更新** → 可能导致状态不一致

### 为什么 tabs 仍然显示？
分组 tabs 基于 `DEFAULT_GROUPS` 静态列表生成，与实际卡牌数据无关，所以即使没有卡牌也会正常显示。

## 修复方案
| 方案 | 描述 | 权重 |
|------|------|------|
| A | personId 自动同步修复 | 8/10 |
| B | CSS 动画保险 | 3/10 |

选择方案 A 作为主修复，同时添加空状态提示。

## 修改文件
- `App.jsx`: 添加 personId 同步 useEffect + 孤儿卡牌修复
- `CardGrid.jsx`: 添加空状态提示 UI
- `storage.js`: 新增 `repairOrphanCards()` 函数
- `App.css`: 空状态样式

## 经验总结
1. **多层级数据过滤需要同步验证**：当数据经过多层过滤（person → group → slice）时，任何一层的 ID 不匹配都会导致空结果
2. **静态默认值会掩盖数据问题**：UI 元素如果使用静态默认值而不完全依赖动态数据，可能会误导调试方向
3. **开发环境 HMR 可能破坏数据一致性**：需要在初始化时添加数据完整性检查
4. **空状态应有明确提示**：避免用户看到空白页面而不知道原因
