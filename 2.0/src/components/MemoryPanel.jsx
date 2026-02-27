function formatMemoryTime(isoTime) {
  const date = new Date(isoTime)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MemoryPanel({ logs, collapsed, onToggle }) {
  return (
    <aside className={`memory-panel ${collapsed ? 'collapsed' : ''}`}>
      <button type="button" className="memory-toggle" onClick={onToggle}>
        回忆手账
      </button>

      <div className="memory-body">
        {logs.length === 0 ? (
          <div className="memory-empty">还没有记录，先新增一张卡片吧。</div>
        ) : (
          <ul className="memory-list">
            {logs.map((log) => (
              <li key={log.id} className="memory-item">
                <div className="memory-item-text">{log.text}</div>
                <div className="memory-item-time">{formatMemoryTime(log.time)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}

export default MemoryPanel
