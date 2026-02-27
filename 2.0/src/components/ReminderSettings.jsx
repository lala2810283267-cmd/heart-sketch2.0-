import { useState, useCallback } from 'react'
import { sendTestEmail } from '../services/emailReminder'

const REMINDER_DAY_OPTIONS = [
  { value: 1, label: '提前 1 天' },
  { value: 3, label: '提前 3 天' },
  { value: 7, label: '提前 7 天' },
]

function ReminderSettings({ settings, onSave, onClose }) {
  const [form, setForm] = useState({ ...settings })
  const [testStatus, setTestStatus] = useState('')
  const [isTesting, setIsTesting] = useState(false)

  const update = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }, [])

  const toggleDay = useCallback((day) => {
    setForm((prev) => {
      const days = prev.reminderDays.includes(day)
        ? prev.reminderDays.filter((d) => d !== day)
        : [...prev.reminderDays, day].sort((a, b) => a - b)
      return { ...prev, reminderDays: days }
    })
  }, [])

  const handleSave = () => {
    onSave(form)
    onClose()
  }

  const handleTest = async () => {
    if (!form.serviceId || !form.templateId || !form.publicKey || !form.email) {
      setTestStatus('请先填写所有 EmailJS 配置项和收件邮箱')
      return
    }
    setIsTesting(true)
    setTestStatus('发送中...')
    const result = await sendTestEmail(form)
    setIsTesting(false)
    setTestStatus(result.success ? '发送成功！请检查邮箱' : `发送失败：${result.reason}`)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="modal-drawer reminder-settings" onClick={(e) => e.stopPropagation()}>
        <h2>邮件提醒设置</h2>
        <p className="reminder-settings-desc">
          纪念日来临前自动发送提醒邮件。基于
          <a href="https://www.emailjs.com/" target="_blank" rel="noopener noreferrer"> EmailJS </a>
          免费服务（200封/月）。
        </p>

        <div className="field">
          <label className="field-label-row">
            <span>启用邮件提醒</span>
            <button
              type="button"
              className={`toggle-switch ${form.enabled ? 'on' : ''}`}
              onClick={() => update('enabled', !form.enabled)}
              aria-label="开关"
            >
              <span className="toggle-knob" />
            </button>
          </label>
        </div>

        <div className="field">
          <label>收件邮箱</label>
          <input
            className="field-input"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="your@email.com"
          />
        </div>

        <div className="field">
          <label>提醒时间</label>
          <div className="reminder-day-chips">
            {REMINDER_DAY_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={`reminder-chip ${form.reminderDays.includes(value) ? 'active' : ''}`}
                onClick={() => toggleDay(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <details className="emailjs-details">
          <summary>EmailJS 配置</summary>
          <div className="emailjs-help">
            <p>1. 前往 <a href="https://www.emailjs.com/" target="_blank" rel="noopener noreferrer">emailjs.com</a> 注册</p>
            <p>2. 创建 Email Service（连接你的 Gmail / QQ 邮箱）</p>
            <p>3. 创建 Email Template，使用以下变量：</p>
            <code className="emailjs-vars">
              {'{{to_email}} {{event_title}} {{event_emoji}}\n{{event_date}} {{days_ahead}} {{reminder_text}}'}
            </code>
            <p>4. 填入下方的三个 ID</p>
          </div>
          <div className="field">
            <label>Service ID</label>
            <input
              className="field-input"
              value={form.serviceId}
              onChange={(e) => update('serviceId', e.target.value)}
              placeholder="service_xxxxxxx"
            />
          </div>
          <div className="field">
            <label>Template ID</label>
            <input
              className="field-input"
              value={form.templateId}
              onChange={(e) => update('templateId', e.target.value)}
              placeholder="template_xxxxxxx"
            />
          </div>
          <div className="field">
            <label>Public Key</label>
            <input
              className="field-input"
              value={form.publicKey}
              onChange={(e) => update('publicKey', e.target.value)}
              placeholder="xxxxxxxxxxxxxx"
            />
          </div>
          <button
            type="button"
            className="drawer-btn secondary"
            onClick={handleTest}
            disabled={isTesting}
          >
            {isTesting ? '发送中...' : '📧 发送测试邮件'}
          </button>
          {testStatus && <p className="reminder-test-status">{testStatus}</p>}
        </details>

        <div className="drawer-actions">
          <button type="button" className="drawer-btn secondary" onClick={onClose}>取消</button>
          <button type="button" className="drawer-btn primary" onClick={handleSave}>保存设置</button>
        </div>
      </aside>
    </div>
  )
}

export default ReminderSettings
