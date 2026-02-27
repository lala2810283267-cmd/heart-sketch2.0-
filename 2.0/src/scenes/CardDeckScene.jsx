import { useRef, useCallback, useState } from 'react'
import CardDetailModal from '../components/CardDetailModal'
import CardGrid from '../components/CardGrid'
import CuratorDrawer from '../components/CuratorDrawer'
import GachaponView from '../components/GachaponView'
import GroupTabs from '../components/GroupTabs'
import HistoryArchive from '../components/HistoryArchive'
import MemoryPanel from '../components/MemoryPanel'
import PersonSwitcher from '../components/PersonSwitcher'
import { DEFAULT_GROUPS, TOTAL_SLOTS } from '../services/storage'

const VIEW_MODES = { grid: 'grid', gachapon: 'gachapon' }
const VIEW_LABELS = { grid: '🃏 卡牌', gachapon: '🎰 扭蛋机' }

function SharePanel({ shareData, onClose }) {
  const [copied, setCopied] = useState('')

  const copyToClipboard = useCallback(async (text, type) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      window.setTimeout(() => setCopied(''), 2000)
    } catch {
      setCopied('')
    }
  }, [])

  if (!shareData) return null

  return (
    <div className="share-panel">
      <div className="share-panel-header">
        <h4 className="share-panel-title">分享当前卡牌集合</h4>
        <button type="button" className="share-panel-close" onClick={onClose}>×</button>
      </div>
      <p className="share-panel-desc">
        共 {shareData.payload.cards.length} 张卡牌 · 发送给对方后，TA 可以导入并翻牌抽取你准备的礼物
      </p>
      <div className="share-actions">
        <button
          type="button"
          className="share-btn"
          onClick={() => copyToClipboard(shareData.shareURL, 'url')}
        >
          {copied === 'url' ? '✓ 已复制' : '📋 复制链接'}
        </button>
        <button
          type="button"
          className="share-btn share-btn-alt"
          onClick={() => copyToClipboard(shareData.shareCode, 'code')}
        >
          {copied === 'code' ? '✓ 已复制' : '📦 复制代码'}
        </button>
      </div>
    </div>
  )
}

function CardDeckScene({
  active,
  groups,
  activeGroup,
  isCuratorMode,
  isFiltering,
  deletingCardId,
  memoryLogs,
  memoryCollapsed,
  isArchiveOpen,
  isDrawerOpen,
  filteredCards,
  onBackHome,
  onToggleArchive,
  onToggleCurator,
  onGroupSwitch,
  onFlipCard,
  onDeleteCard,
  onToggleMemory,
  onOpenDrawer,
  onCloseDrawer,
  onSaveCard,
  onCloseArchive,
  cards,
  persons,
  currentPersonId,
  onSwitchPerson,
  onAddPerson,
  onDeletePerson,
  onExport,
  onOpenImport,
}) {
  const clickCountRef = useRef(0)
  const clickTimerRef = useRef(null)
  const [shareData, setShareData] = useState(null)
  const [viewMode, setViewMode] = useState(VIEW_MODES.grid)
  const [detailCardId, setDetailCardId] = useState(null)
  const [detailMode, setDetailMode] = useState('single')

  const handleLogoClick = useCallback(() => {
    clickCountRef.current += 1
    clearTimeout(clickTimerRef.current)
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0
      onToggleCurator()
    } else {
      clickTimerRef.current = setTimeout(() => { clickCountRef.current = 0 }, 1500)
    }
  }, [onToggleCurator])

  const handleShare = useCallback(() => {
    const data = onExport()
    if (data) setShareData(data)
  }, [onExport])

  const handleFlipWithDetail = useCallback((cardId) => {
    onFlipCard(cardId)
    setTimeout(() => {
      setDetailMode('single')
      setDetailCardId(cardId)
    }, 900)
  }, [onFlipCard])

  const handleViewDetail = useCallback((cardId) => {
    setDetailMode('browse')
    setDetailCardId(cardId)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setDetailCardId(null)
    setDetailMode('single')
  }, [])

  const unlockedCards = filteredCards.filter(
    (c) => c.status === 'redeemed' || c.status === 'unlocked',
  )

  const detailCards = detailMode === 'browse'
    ? unlockedCards
    : unlockedCards.filter((c) => c.id === detailCardId)

  const detailIndex = detailCardId
    ? detailCards.findIndex((c) => c.id === detailCardId)
    : -1

  return (
    <section className={`scene card-deck-scene ${active ? 'active' : ''}`}>
      <div className="home-bg-gradient" />

      <div className="curator-page">
        <header className="scene-header">
          <div className="scene-header-left">
            <button type="button" className="back-pill" onClick={onBackHome}>
              <span className="back-arrow">‹</span> 返回
            </button>
          </div>
          <h2 className="scene-title" onClick={handleLogoClick}>卡牌集</h2>
          <div className="scene-header-right">
            <PersonSwitcher
              persons={persons}
              currentPersonId={currentPersonId}
              onSwitch={onSwitchPerson}
              onAdd={onAddPerson}
              onDelete={onDeletePerson}
            />
          </div>
        </header>

        <div className="deck-actions-bar">
          <button type="button" className="action-pill" onClick={onOpenImport}>
            📥 导入
          </button>
          <button type="button" className="action-pill" onClick={handleShare} disabled={cards.length === 0}>
            📤 分享
          </button>
          <button
            type="button"
            className={`action-pill ${isArchiveOpen ? 'active' : ''}`}
            onClick={onToggleArchive}
          >
            📖 历史
          </button>
          <button
            type="button"
            className={`action-pill ${isCuratorMode ? 'active' : ''}`}
            onClick={onToggleCurator}
          >
            {isCuratorMode ? '✨ 管理中' : '🎨 管理'}
          </button>
        </div>

        {shareData && <SharePanel shareData={shareData} onClose={() => setShareData(null)} />}

        <div className="view-mode-toggle">
          {Object.entries(VIEW_LABELS).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={`view-mode-btn ${viewMode === mode ? 'active' : ''}`}
              onClick={() => setViewMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>

        {viewMode === VIEW_MODES.grid ? (
          <>
            <GroupTabs groups={groups} activeGroup={activeGroup} onSwitch={onGroupSwitch} />
            <CardGrid
              cards={filteredCards}
              totalSlots={TOTAL_SLOTS}
              activeGroup={activeGroup}
              isCuratorMode={isCuratorMode}
              isFiltering={isFiltering}
              deletingCardId={deletingCardId}
              onFlip={handleFlipWithDetail}
              onViewDetail={handleViewDetail}
              onDelete={onDeleteCard}
              onOpenDrawer={onOpenDrawer}
            />
          </>
        ) : (
          <GachaponView cards={cards} onFlip={onFlipCard} />
        )}

        <MemoryPanel logs={memoryLogs} collapsed={memoryCollapsed} onToggle={onToggleMemory} />
        <HistoryArchive isOpen={isArchiveOpen} onClose={onCloseArchive} cardData={cards} />

        {isDrawerOpen ? (
          <CuratorDrawer
            groups={groups.filter((item) => item !== '全部')}
            defaultGroup={activeGroup !== '全部' ? activeGroup : DEFAULT_GROUPS[0]}
            persons={persons}
            currentPersonId={currentPersonId}
            onClose={onCloseDrawer}
            onSave={onSaveCard}
            onAddPerson={onAddPerson}
            onDeletePerson={onDeletePerson}
          />
        ) : null}

        {detailCardId && detailIndex >= 0 && (
          <CardDetailModal
            cards={detailCards}
            initialIndex={detailIndex}
            onClose={handleCloseDetail}
          />
        )}
      </div>
    </section>
  )
}

export default CardDeckScene
