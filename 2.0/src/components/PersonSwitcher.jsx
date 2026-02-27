import { useState, useRef, useEffect, useCallback } from 'react'

function PersonSwitcher({ persons, currentPersonId, onSwitch, onAdd, onDelete }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const dropRef = useRef(null)
  const inputRef = useRef(null)

  const currentPerson = persons.find((p) => p.id === currentPersonId) || persons[0]

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setIsOpen(false)
        setIsAdding(false)
        setNewName('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  useEffect(() => {
    if (isAdding && inputRef.current) inputRef.current.focus()
  }, [isAdding])

  const handleSelect = useCallback((id) => {
    onSwitch(id)
    setIsOpen(false)
  }, [onSwitch])

  const handleSubmitNew = useCallback(() => {
    const trimmed = newName.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setNewName('')
    setIsAdding(false)
    setIsOpen(false)
  }, [newName, onAdd])

  return (
    <div className="person-switcher" ref={dropRef}>
      <button
        type="button"
        className="person-switcher-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="person-avatar">{currentPerson?.name?.charAt(0) || '?'}</span>
        <span className="person-name">{currentPerson?.name || '选择'}</span>
        <span className={`person-chevron ${isOpen ? 'open' : ''}`}>›</span>
      </button>

      {isOpen && (
        <div className="person-dropdown">
          {persons.map((p) => (
            <div
              key={p.id}
              className={`person-option ${p.id === currentPersonId ? 'active' : ''}`}
            >
              <button
                type="button"
                className="person-option-btn"
                onClick={() => handleSelect(p.id)}
              >
                <span className="person-option-avatar">{p.name.charAt(0)}</span>
                <span className="person-option-name">{p.name}</span>
              </button>
              {persons.length > 1 && (
                <button
                  type="button"
                  className="person-option-delete"
                  onClick={(e) => { e.stopPropagation(); onDelete(p.id) }}
                  title="删除"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {isAdding ? (
            <div className="person-add-form">
              <input
                ref={inputRef}
                className="person-add-input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitNew() }}
                placeholder="输入名称..."
                maxLength={20}
              />
              <button type="button" className="person-add-confirm" onClick={handleSubmitNew}>✓</button>
            </div>
          ) : (
            <button
              type="button"
              className="person-add-btn"
              onClick={() => setIsAdding(true)}
            >
              + 新增人物
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default PersonSwitcher
