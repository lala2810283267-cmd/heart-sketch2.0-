import { useState, useMemo, useEffect, useCallback } from 'react'
import PersonSwitcher from '../components/PersonSwitcher'
import ReminderSettings from '../components/ReminderSettings'
import { createId } from '../services/storage'
import { loadReminderSettings, saveReminderSettings, checkAndSendReminders } from '../services/emailReminder'

const EVENT_TYPES = {
  anniversary: { label: '纪念日', emoji: '💍' },
  birthday: { label: '生日', emoji: '🎂' },
  holiday: { label: '节日', emoji: '🎊' },
  family: { label: '家庭', emoji: '👨‍👩‍👧‍👦' },
  gift: { label: '送礼', emoji: '🎁' },
  custom: { label: '自定义', emoji: '✨' },
}

function formatCountdown(diffMs) {
  if (diffMs <= 0) return null
  const days = Math.floor(diffMs / 86400000)
  const hours = Math.floor((diffMs % 86400000) / 3600000)
  const minutes = Math.floor((diffMs % 3600000) / 60000)
  const seconds = Math.floor((diffMs % 60000) / 1000)
  return { days, hours, minutes, seconds }
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

function daysAgo(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.floor((now.getTime() - d.getTime()) / 86400000)
}

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

function CountdownHero({ event }) {
  const now = useNow(1000)

  if (!event) {
    return (
      <div className="countdown-hero">
        <div className="countdown-empty-text">暂无即将到来的事件</div>
      </div>
    )
  }

  const target = new Date(event.date + 'T00:00:00').getTime()
  const cd = formatCountdown(target - now)

  return (
    <div className="countdown-hero">
      <div className="countdown-overline">下一个纪念日</div>
      <div className="countdown-emoji">{event.emoji}</div>
      <h2 className="countdown-event-title">{event.title}</h2>
      <p className="countdown-event-date">{formatDate(event.date)}</p>
      {cd ? (
        <div className="countdown-timer">
          <div className="cd-unit">
            <span className="cd-value">{cd.days}</span>
            <span className="cd-label">天</span>
          </div>
          <span className="cd-sep">:</span>
          <div className="cd-unit">
            <span className="cd-value">{String(cd.hours).padStart(2, '0')}</span>
            <span className="cd-label">时</span>
          </div>
          <span className="cd-sep">:</span>
          <div className="cd-unit">
            <span className="cd-value">{String(cd.minutes).padStart(2, '0')}</span>
            <span className="cd-label">分</span>
          </div>
          <span className="cd-sep">:</span>
          <div className="cd-unit">
            <span className="cd-value">{String(cd.seconds).padStart(2, '0')}</span>
            <span className="cd-label">秒</span>
          </div>
        </div>
      ) : (
        <div className="countdown-today">就是今天！🎉</div>
      )}
      {event.desc && <p className="countdown-desc">{event.desc}</p>}
    </div>
  )
}

function EventCard({ event, isPast, personName, onDelete }) {
  const typeInfo = EVENT_TYPES[event.type] || EVENT_TYPES.custom
  return (
    <article className={`event-card ${isPast ? 'past' : 'upcoming'}`}>
      <div className="event-card-indicator" />
      <div className="event-card-emoji">{event.emoji}</div>
      <div className="event-card-body">
        <div className="event-card-row">
          <h4 className="event-card-title">{event.title}</h4>
          <span className="event-card-type">{typeInfo.label}</span>
          {onDelete && (
            <button type="button" className="event-delete-btn" onClick={() => onDelete(event.id)} title="删除">×</button>
          )}
        </div>
        <p className="event-card-date">{formatDate(event.date)}</p>
        {personName && <p className="event-card-person">{personName}</p>}
        {event.desc && <p className="event-card-desc">{event.desc}</p>}
        {isPast && (
          <span className="event-card-elapsed">{daysAgo(event.date)} 天前</span>
        )}
      </div>
    </article>
  )
}

function AddEventModal({ onClose, onSave, persons, currentPersonId }) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [type, setType] = useState('custom')
  const [emoji, setEmoji] = useState('✨')
  const [desc, setDesc] = useState('')
  const [personId, setPersonId] = useState(currentPersonId || '')

  const handleSave = () => {
    if (!title.trim() || !date) return
    onSave({ id: createId(), title: title.trim(), date, type, emoji, desc: desc.trim(), personId })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="modal-drawer" onClick={(e) => e.stopPropagation()}>
        <h2>新增纪念日</h2>
        <p>记录你们的重要时刻</p>
        <div className="field">
          <label>事件名称</label>
          <input className="field-input serif" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：恋爱纪念日" />
        </div>
        <div className="field">
          <label>关联人物</label>
          <select className="field-input" value={personId} onChange={(e) => setPersonId(e.target.value)}>
            <option value="">全部人物</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>日期</label>
          <input className="field-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label>类型</label>
          <select className="field-input" value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(EVENT_TYPES).map(([key, info]) => (
              <option key={key} value={key}>{info.emoji} {info.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>图标表情</label>
          <input className="field-input" value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="💍" />
        </div>
        <div className="field">
          <label>描述（可选）</label>
          <input className="field-input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="写点什么来纪念..." />
        </div>
        <div className="drawer-actions">
          <button type="button" className="drawer-btn secondary" onClick={onClose}>取消</button>
          <button type="button" className="drawer-btn primary" onClick={handleSave}>保存</button>
        </div>
      </aside>
    </div>
  )
}

function PartyScene({ active, onBackHome, events, onUpdateEvents, persons, currentPersonId, onSwitchPerson, onAddPerson, onDeletePerson }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [showReminderSettings, setShowReminderSettings] = useState(false)
  const [reminderSettings, setReminderSettings] = useState(() => loadReminderSettings())
  const [reminderStatus, setReminderStatus] = useState(null)
  const [filterPerson, setFilterPerson] = useState('all')

  useEffect(() => {
    if (!active || !reminderSettings.enabled) return
    let cancelled = false
    checkAndSendReminders(events, reminderSettings).then((results) => {
      if (cancelled || results.length === 0) return
      const sent = results.filter((r) => r.success)
      if (sent.length > 0) {
        setReminderStatus(`已发送 ${sent.length} 条提醒邮件`)
        window.setTimeout(() => setReminderStatus(null), 5000)
      }
    })
    return () => { cancelled = true }
  }, [active, events, reminderSettings])

  const handleSaveReminder = useCallback((newSettings) => {
    setReminderSettings(newSettings)
    saveReminderSettings(newSettings)
  }, [])

  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const nowTs = now.getTime()

  const filteredEvents = useMemo(() => {
    if (filterPerson === 'all') return events
    return events.filter((ev) => ev.personId === filterPerson || !ev.personId)
  }, [events, filterPerson])

  const { upcoming, past, nextEvent } = useMemo(() => {
    const sorted = [...filteredEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const up = sorted.filter((ev) => new Date(ev.date + 'T00:00:00').getTime() >= nowTs)
    const pa = sorted.filter((ev) => new Date(ev.date + 'T00:00:00').getTime() < nowTs).reverse()
    return { upcoming: up, past: pa, nextEvent: up[0] || null }
  }, [filteredEvents, nowTs])

  const getPersonName = useCallback((personId) => {
    if (!personId) return null
    const p = persons.find((pp) => pp.id === personId)
    return p ? p.name : null
  }, [persons])

  const handleAddEvent = useCallback((newEvent) => {
    onUpdateEvents([...events, newEvent])
    setShowAddModal(false)
  }, [events, onUpdateEvents])

  const handleDeleteEvent = useCallback((eventId) => {
    onUpdateEvents(events.filter((ev) => ev.id !== eventId))
  }, [events, onUpdateEvents])

  return (
    <section className={`scene party-scene ${active ? 'active' : ''}`}>
      <div className="home-bg-gradient" />

      <div className="party-page">
        <header className="scene-header">
          <div className="scene-header-left">
            <button type="button" className="back-pill" onClick={onBackHome}>
              <span className="back-arrow">‹</span> 返回
            </button>
          </div>
          <h2 className="scene-title">纪念日</h2>
          <div className="scene-header-right">
            <PersonSwitcher
              persons={persons}
              currentPersonId={currentPersonId}
              onSwitch={onSwitchPerson}
              onAdd={onAddPerson}
              onDelete={onDeletePerson}
            />
            <button type="button" className="action-pill" onClick={() => setShowReminderSettings(true)}>
              {reminderSettings.enabled ? '🔔' : '🔕'} 提醒
            </button>
            <button type="button" className="action-pill" onClick={() => setShowAddModal(true)}>+ 新增</button>
          </div>
        </header>

        <div className="party-person-filter">
          <button
            type="button"
            className={`party-filter-btn ${filterPerson === 'all' ? 'active' : ''}`}
            onClick={() => setFilterPerson('all')}
          >
            全部
          </button>
          {persons.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`party-filter-btn ${filterPerson === p.id ? 'active' : ''}`}
              onClick={() => setFilterPerson(p.id)}
            >
              {p.name}
            </button>
          ))}
        </div>

        <CountdownHero event={nextEvent} />

        {reminderStatus && (
          <div className="reminder-toast">📧 {reminderStatus}</div>
        )}

        <div className="timeline-section">
          {upcoming.length > 0 && (
            <div className="timeline-group">
              <h3 className="timeline-group-title">即将到来</h3>
              <div className="timeline-list">
                {upcoming.map((ev) => (
                  <EventCard key={ev.id} event={ev} isPast={false} personName={filterPerson === 'all' ? getPersonName(ev.personId) : null} onDelete={handleDeleteEvent} />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div className="timeline-group">
              <h3 className="timeline-group-title">已经过去</h3>
              <div className="timeline-list">
                {past.map((ev) => (
                  <EventCard key={ev.id} event={ev} isPast={true} personName={filterPerson === 'all' ? getPersonName(ev.personId) : null} onDelete={handleDeleteEvent} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <AddEventModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddEvent}
          persons={persons}
          currentPersonId={currentPersonId}
        />
      )}

      {showReminderSettings && (
        <ReminderSettings
          settings={reminderSettings}
          onSave={handleSaveReminder}
          onClose={() => setShowReminderSettings(false)}
        />
      )}
    </section>
  )
}

export default PartyScene
