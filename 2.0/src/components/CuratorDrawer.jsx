import { useState, useRef, useMemo, useCallback } from 'react'

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result || '')
    reader.onerror = () => reject(new Error('File read failed'))
    reader.readAsDataURL(file)
  })
}

const PET_LABELS = { puppy: '🐶 小狗', kitty: '🐱 小猫', snake: '🐍 小蛇' }
const PET_KEYS = ['puppy', 'kitty', 'snake']

/* ── Person Management Section ── */
function PersonManager({ persons, currentPersonId, onAdd, onDelete, onSwitch }) {
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPetType, setNewPetType] = useState('puppy')
  const inputRef = useRef(null)

  const handleSubmit = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    onAdd(trimmed, newPetType)
    setNewName('')
    setNewPetType('puppy')
    setIsAdding(false)
  }

  return (
    <div className="curator-section">
      <h3 className="curator-section-title">人物 / 集合</h3>
      <div className="person-manager-list">
        {persons.map((p) => (
          <div key={p.id} className={`pm-item ${p.id === currentPersonId ? 'active' : ''}`}>
            <button type="button" className="pm-item-btn" onClick={() => onSwitch(p.id)}>
              <span className="pm-avatar">{p.name.charAt(0)}</span>
              <span className="pm-name">{p.name}</span>
              <span className="pm-pet-badge">{PET_LABELS[p.petType] || PET_LABELS.puppy}</span>
              {p.id === currentPersonId && <span className="pm-active-dot" />}
            </button>
            {persons.length > 1 && (
              <button type="button" className="pm-delete" onClick={() => onDelete(p.id)} title="删除">×</button>
            )}
          </div>
        ))}
      </div>
      {isAdding ? (
        <div className="pm-add-form">
          <input
            ref={inputRef}
            className="pm-add-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
            placeholder="输入名称..."
            maxLength={20}
            autoFocus
          />
          <select className="pm-pet-select" value={newPetType} onChange={(e) => setNewPetType(e.target.value)}>
            {PET_KEYS.map((k) => <option key={k} value={k}>{PET_LABELS[k]}</option>)}
          </select>
          <button type="button" className="pm-add-confirm" onClick={handleSubmit}>✓</button>
          <button type="button" className="pm-add-cancel" onClick={() => { setIsAdding(false); setNewName(''); setNewPetType('puppy') }}>✕</button>
        </div>
      ) : (
        <button type="button" className="pm-add-trigger" onClick={() => setIsAdding(true)}>
          + 新增人物
        </button>
      )}
    </div>
  )
}

/* ── Batch Upload Item Row ── */
function UploadItem({ item, index, onUpdate, onRemove }) {
  return (
    <div className="batch-item">
      <div className="batch-item-preview">
        <img src={item.base64} alt={item.title || `Image ${index + 1}`} />
        <button type="button" className="batch-item-remove" onClick={() => onRemove(index)}>×</button>
      </div>
      <div className="batch-item-fields">
        <input
          className="field-input batch-title-input serif"
          value={item.title}
          onChange={(e) => onUpdate(index, 'title', e.target.value)}
          placeholder="卡牌标题..."
        />
        <input
          className="field-input batch-link-input"
          value={item.link}
          onChange={(e) => onUpdate(index, 'link', e.target.value)}
          placeholder="购物链接（可选）"
          type="url"
        />
      </div>
    </div>
  )
}

/* ── Main CuratorDrawer ── */
function CuratorDrawer({
  groups,
  defaultGroup,
  persons,
  currentPersonId,
  onClose,
  onSave,
  onAddPerson,
  onDeletePerson,
}) {
  const [items, setItems] = useState([])
  const [group, setGroup] = useState(defaultGroup || '')
  const [personId, setPersonId] = useState(currentPersonId || '')
  const [statusText, setStatusText] = useState('')
  const [isDragover, setIsDragover] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef(null)

  const currentPerson = useMemo(
    () => persons.find((p) => p.id === personId) || persons[0],
    [persons, personId],
  )

  const processFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList).filter((f) => f.type?.startsWith('image/'))
    if (files.length === 0) {
      setStatusText('请选择有效的图片文件。')
      return
    }

    setIsProcessing(true)
    setStatusText(`正在处理 ${files.length} 张图片...`)

    try {
      const results = await Promise.all(
        files.map(async (f) => ({
          base64: await readFileAsBase64(f),
          title: f.name.replace(/\.[^.]+$/, ''),
          link: '',
          fileName: f.name,
        })),
      )
      setItems((prev) => [...prev, ...results])
      setStatusText(`已添加 ${results.length} 张图片，共 ${items.length + results.length} 张待保存。`)
    } catch {
      setStatusText('部分图片读取失败，请重试。')
    } finally {
      setIsProcessing(false)
    }
  }, [items.length])

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragover(false)
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files)
  }

  const handleFileChange = (e) => {
    if (e.target.files?.length) processFiles(e.target.files)
    e.target.value = ''
  }

  const updateItem = useCallback((index, field, value) => {
    setItems((prev) => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }, [])

  const removeItem = useCallback((index) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleSubmit = () => {
    if (items.length === 0) { setStatusText('请先上传至少一张图片。'); return }
    const trimGroup = group.trim()
    if (!trimGroup) { setStatusText('请填写分组。'); return }

    const untitled = items.findIndex((it) => !it.title.trim())
    if (untitled >= 0) { setStatusText(`第 ${untitled + 1} 张图片缺少标题。`); return }

    const payload = items.map((it) => ({
      title: it.title.trim(),
      group: trimGroup,
      image: it.base64,
      link: it.link.trim(),
      personId: personId || currentPerson?.id || 'p1',
    }))

    onSave(payload)
  }

  return (
    <div className="curator-backdrop visible" onClick={onClose}>
      <aside className="curator-drawer visible" onClick={(e) => e.stopPropagation()}>
        <div className="curator-drawer-header">
          <div>
            <h2>卡牌管理</h2>
            <p>批量上传图片到卡牌集合中。</p>
          </div>
          <button type="button" className="curator-close-btn" onClick={onClose}>×</button>
        </div>

        {/* Person Management */}
        <PersonManager
          persons={persons}
          currentPersonId={personId}
          onAdd={onAddPerson}
          onDelete={onDeletePerson}
          onSwitch={(id) => setPersonId(id)}
        />

        {/* Assign To */}
        <div className="field">
          <label htmlFor="assign-person">分配给</label>
          <select
            id="assign-person"
            className="field-input field-select"
            value={personId}
            onChange={(e) => setPersonId(e.target.value)}
          >
            {persons.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* Group / Category */}
        <div className="field">
          <label htmlFor="batch-group">分组 / 类别</label>
          <input
            id="batch-group"
            className="field-input"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            list="batch-group-options"
            placeholder="例如：纪念日"
          />
          <datalist id="batch-group-options">
            {groups.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        {/* Upload Zone */}
        <label
          className={`upload-zone ${isDragover ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragover(true) }}
          onDragLeave={() => setIsDragover(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
          />
          <div className="upload-icon">✦</div>
          <div className="upload-label">拖拽图片到这里，或点击上传</div>
          <div className="upload-sublabel">支持多选 · JPG / PNG / WebP</div>
        </label>

        {/* Batch Preview List */}
        {items.length > 0 && (
          <div className="batch-list">
            <div className="batch-list-header">
              <span className="batch-count">{items.length} 张图片</span>
              <button type="button" className="batch-clear" onClick={() => setItems([])}>全部清除</button>
            </div>
            {items.map((item, idx) => (
              <UploadItem
                key={`${item.fileName}-${idx}`}
                item={item}
                index={idx}
                onUpdate={updateItem}
                onRemove={removeItem}
              />
            ))}
          </div>
        )}

        <div className="upload-status">{isProcessing ? '⏳ ' : ''}{statusText}</div>

        <div className="drawer-actions">
          <button type="button" className="drawer-btn secondary" onClick={onClose}>
            关闭
          </button>
          <button
            type="button"
            className="drawer-btn primary"
            onClick={handleSubmit}
            disabled={isProcessing || items.length === 0}
          >
            保存 {items.length > 0 ? `${items.length} 张卡牌` : '卡牌'}
          </button>
        </div>
      </aside>
    </div>
  )
}

export default CuratorDrawer
