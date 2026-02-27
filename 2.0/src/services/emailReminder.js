import emailjs from '@emailjs/browser'

const REMINDER_STORAGE_KEY = 'giftExchange_reminderSettings'
const SENT_LOG_KEY = 'giftExchange_sentReminders'

const DEFAULT_SETTINGS = {
  enabled: false,
  email: '',
  serviceId: '',
  templateId: '',
  publicKey: '',
  reminderDays: [1, 3],
}

export function loadReminderSettings() {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveReminderSettings(settings) {
  localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(settings))
}

function loadSentLog() {
  try {
    const raw = localStorage.getItem(SENT_LOG_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveSentLog(log) {
  localStorage.setItem(SENT_LOG_KEY, JSON.stringify(log))
}

function getReminderKey(eventId, daysAhead) {
  const today = new Date().toISOString().slice(0, 10)
  return `${eventId}_${daysAhead}d_${today}`
}

function getUpcomingReminders(events, settings) {
  if (!settings.enabled || !settings.email) return []

  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const sentLog = loadSentLog()
  const reminders = []

  for (const event of events) {
    const eventDate = new Date(event.date + 'T00:00:00')
    if (Number.isNaN(eventDate.getTime())) continue

    const diffMs = eventDate.getTime() - now.getTime()
    const diffDays = Math.round(diffMs / 86400000)

    for (const daysBefore of settings.reminderDays) {
      if (diffDays === daysBefore) {
        const key = getReminderKey(event.id, daysBefore)
        if (!sentLog[key]) {
          reminders.push({ event, daysAhead: daysBefore, key })
        }
      }
    }
  }

  return reminders
}

export async function sendReminderEmail(settings, event, daysAhead) {
  if (!settings.serviceId || !settings.templateId || !settings.publicKey) {
    return { success: false, reason: 'missing_config' }
  }

  const dateStr = new Date(event.date + 'T00:00:00').toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
  const dayText = daysAhead === 0 ? '就是今天' : `还有 ${daysAhead} 天`

  try {
    await emailjs.send(settings.serviceId, settings.templateId, {
      to_email: settings.email,
      event_title: event.title,
      event_emoji: event.emoji || '📅',
      event_date: dateStr,
      event_desc: event.desc || '',
      days_ahead: dayText,
      reminder_text: `${event.emoji || '📅'} ${event.title} ${dayText}（${dateStr}）`,
    }, settings.publicKey)

    return { success: true }
  } catch (err) {
    return { success: false, reason: err?.text || 'send_failed' }
  }
}

export async function checkAndSendReminders(events, settings) {
  if (!settings?.enabled) return []

  const reminders = getUpcomingReminders(events, settings)
  if (reminders.length === 0) return []

  const sentLog = loadSentLog()
  const results = []

  for (const { event, daysAhead, key } of reminders) {
    const result = await sendReminderEmail(settings, event, daysAhead)
    if (result.success) {
      sentLog[key] = { sentAt: new Date().toISOString(), event: event.title }
    }
    results.push({ event, daysAhead, ...result })
  }

  const cutoff = Date.now() - 7 * 86400000
  for (const k of Object.keys(sentLog)) {
    const dateStr = k.split('_').pop()
    if (dateStr && new Date(dateStr).getTime() < cutoff) {
      delete sentLog[k]
    }
  }

  saveSentLog(sentLog)
  return results
}

export async function sendTestEmail(settings) {
  return sendReminderEmail(settings, {
    id: 'test',
    title: '测试纪念日提醒',
    emoji: '🧪',
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    desc: '这是一封测试邮件，确认邮件提醒功能已正确配置。',
  }, 1)
}
