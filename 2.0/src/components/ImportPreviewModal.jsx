import { useState, useCallback } from 'react'
import { decodeShareData, validateImportPayload } from '../services/storage'

const PET_LABEL = { puppy: '🐶 小狗', kitty: '🐱 小猫', snake: '🐍 小蛇' }

function ImportPreviewModal({ onClose, onImport, initialData }) {
  const [importData, setImportData] = useState(initialData || null)
  const [pasteValue, setPasteValue] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState(initialData ? 'preview' : 'input')

  const handleParse = useCallback(() => {
    const trimmed = pasteValue.trim()
    if (!trimmed) { setError('请粘贴分享链接或导入代码。'); return }

    let data = null

    if (trimmed.includes('#import=')) {
      const encoded = trimmed.split('#import=')[1]
      data = decodeShareData(encoded)
    } else {
      data = decodeShareData(trimmed)
    }

    if (!data) {
      try { data = JSON.parse(trimmed) } catch { /* not JSON */ }
    }

    if (!data || !validateImportPayload(data)) {
      setError('无法解析该链接/代码，请检查后重试。')
      return
    }

    setImportData(data)
    setError('')
    setMode('preview')
  }, [pasteValue])

  const handleConfirmImport = useCallback(() => {
    if (!importData) return
    onImport(importData)
  }, [importData, onImport])

  return (
    <div className="curator-backdrop visible" onClick={onClose}>
      <aside className="curator-drawer visible import-modal" onClick={(e) => e.stopPropagation()}>
        <div className="curator-drawer-header">
          <div>
            <h2>导入卡牌集合</h2>
            <p>{mode === 'input' ? '粘贴分享链接或导入代码来接收别人准备的礼物卡牌。' : '确认要导入以下卡牌集合吗？'}</p>
          </div>
          <button type="button" className="curator-close-btn" onClick={onClose}>×</button>
        </div>

        {mode === 'input' && (
          <>
            <div className="field">
              <label htmlFor="import-input">分享链接 / 导入代码</label>
              <textarea
                id="import-input"
                className="field-input import-textarea"
                value={pasteValue}
                onChange={(e) => { setPasteValue(e.target.value); setError('') }}
                placeholder="粘贴完整的分享链接，或导入代码..."
                rows={4}
              />
            </div>
            {error && <div className="import-error">{error}</div>}
            <div className="drawer-actions">
              <button type="button" className="drawer-btn secondary" onClick={onClose}>取消</button>
              <button type="button" className="drawer-btn primary" onClick={handleParse}>解析</button>
            </div>
          </>
        )}

        {mode === 'preview' && importData && (
          <>
            <div className="import-preview">
              <div className="import-person-card">
                <span className="import-person-avatar">
                  {importData.person.name.charAt(0)}
                </span>
                <div className="import-person-info">
                  <span className="import-person-name">{importData.person.name}</span>
                  <span className="import-person-pet">
                    {PET_LABEL[importData.person.petType] || PET_LABEL.puppy}
                  </span>
                </div>
              </div>

              <div className="import-stats">
                <div className="import-stat">
                  <span className="import-stat-value">{importData.cards.length}</span>
                  <span className="import-stat-label">张卡牌</span>
                </div>
                <div className="import-stat">
                  <span className="import-stat-value">
                    {new Set(importData.cards.map((c) => c.group)).size}
                  </span>
                  <span className="import-stat-label">个分组</span>
                </div>
                <div className="import-stat">
                  <span className="import-stat-value">
                    {importData.cards.filter((c) => c.link).length}
                  </span>
                  <span className="import-stat-label">含链接</span>
                </div>
              </div>

              <div className="import-card-list">
                <h4 className="import-list-title">卡牌预览</h4>
                {importData.cards.slice(0, 8).map((card, idx) => (
                  <div key={idx} className="import-card-row">
                    <span className="import-card-idx">{idx + 1}</span>
                    <span className="import-card-title">{card.title}</span>
                    <span className="import-card-group">{card.group}</span>
                  </div>
                ))}
                {importData.cards.length > 8 && (
                  <div className="import-card-row import-more">
                    ...还有 {importData.cards.length - 8} 张卡牌
                  </div>
                )}
              </div>
            </div>

            <div className="drawer-actions">
              <button type="button" className="drawer-btn secondary" onClick={() => { setMode('input'); setImportData(null) }}>
                返回
              </button>
              <button type="button" className="drawer-btn primary" onClick={handleConfirmImport}>
                确认导入 {importData.cards.length} 张卡牌
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default ImportPreviewModal
