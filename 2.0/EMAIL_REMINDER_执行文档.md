# 邮件提醒 + 卡牌显示修复 执行文档

## 本次修改概述

### 1. 卡牌显示问题彻底修复

**根因**：两个问题叠加
- **端口问题**：旧 Node 进程占据了 5173 端口，开发服务器被迫使用 5174，但用户一直访问 5173
- **CSS 问题**：`.card-item` 设置了 `opacity: 0`，依赖 `cardFadeIn` 动画变为可见。如果动画未执行（变量缺失、浏览器差异等），卡牌永远不可见

**修复**：
- 清理了旧的 Node 进程，服务器现在正确运行在 5173
- 将 `.card-item` 的 `opacity: 0 + animation: forwards` 改为 `animation: both`（无显式 opacity:0），如果动画失败则元素保持默认可见
- 添加了 personId 自动同步和孤儿卡牌修复逻辑
- 添加了卡牌为空时的友好提示

### 2. 纪念日邮件提醒功能

**方案评估**：
| 方案 | 描述 | 优点 | 缺点 | 权重 |
|------|------|------|------|------|
| A: EmailJS | 客户端直发邮件 | 无需后端，免费200封/月 | 需注册第三方服务 | **8/10** |
| B: Web Push | 浏览器推送通知 | 完全免费，无第三方 | 需打开浏览器才能收到 | 5/10 |

选择 **方案A: EmailJS**

**实现架构**：
```
用户打开纪念日页面
  → 检查 reminderSettings.enabled
  → 遍历事件列表，找出距今 1/3/7 天的事件
  → 检查 sentLog 避免重复发送
  → 通过 EmailJS API 发送提醒邮件
  → 记录发送日志到 localStorage
```

## 修改的文件

### 新增文件
- `src/services/emailReminder.js` — 邮件提醒核心服务
  - `loadReminderSettings()` / `saveReminderSettings()` — 设置存储
  - `checkAndSendReminders()` — 自动检查并发送提醒
  - `sendTestEmail()` — 发送测试邮件
- `src/components/ReminderSettings.jsx` — 提醒设置面板组件
  - 开关控制、邮箱配置、提醒天数选择
  - EmailJS 配置（Service ID / Template ID / Public Key）
  - 测试邮件发送按钮

### 修改文件
- `src/App.css` — 修复 `.card-item` opacity 问题 + 新增提醒设置样式
- `src/scenes/PartyScene.jsx` — 集成邮件提醒 + 事件删除功能 + 提醒设置入口
- `src/App.jsx` — personId 自动同步逻辑
- `src/services/storage.js` — 新增 `repairOrphanCards()` 函数
- `src/components/CardGrid.jsx` — 空状态提示

## 使用指南：EmailJS 配置

1. 访问 [emailjs.com](https://www.emailjs.com/) 注册免费账号
2. 创建 Email Service（支持 Gmail / QQ邮箱 / Outlook）
3. 创建 Email Template，推荐内容：
   ```
   主题：{{event_emoji}} {{event_title}} {{days_ahead}}
   正文：亲爱的，{{reminder_text}}
         {{event_date}}
         {{event_desc}}
   ```
4. 可用变量：`to_email`, `event_title`, `event_emoji`, `event_date`, `event_desc`, `days_ahead`, `reminder_text`
5. 在纪念日页面点击「🔕 提醒」按钮，填入 Service ID、Template ID、Public Key
6. 发送测试邮件验证配置

## 经验总结

1. **开发端口冲突**：开发时要确认用户访问的端口和实际运行的端口一致，`netstat -aon | findstr :端口号` 快速排查
2. **CSS 动画作为可见性条件是危险的**：永远不要用 `opacity: 0` + animation 作为元素可见的唯一途径。用 `animation-fill-mode: both` 代替显式 opacity:0 更安全
3. **纯前端邮件发送**：EmailJS 是纯前端发邮件的最佳方案，免费额度足够个人使用。但密钥存储在客户端，不适合敏感数据
