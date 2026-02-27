import { useRef, useState, useCallback, useEffect } from 'react'
import { useHandTracking } from './HandTracker'
import VintageStamp from './VintageStamp'

const TILT_MAX = 12

function LuxuryCard({ card, index, isCuratorMode, isUnlocked, isDeleting, cardMeta, onFlip, onViewDetail, onDelete }) {
  const cardRef = useRef(null)
  const tiltActiveRef = useRef(false)
  const [isFlipping, setIsFlipping] = useState(false)
  const { ringX, ringY, isTracking } = useHandTracking()

  const handleFlip = useCallback(() => {
    if (isFlipping) return
    if (isUnlocked) {
      onViewDetail?.(card.id)
      return
    }
    setIsFlipping(true)
    onFlip(card.id)
    window.setTimeout(() => setIsFlipping(false), 1000)
  }, [card.id, isUnlocked, isFlipping, onFlip, onViewDetail])

  useEffect(() => {
    const el = cardRef.current
    if (!el) return

    if (!isTracking || !ringX || !ringY) {
      if (tiltActiveRef.current) {
        tiltActiveRef.current = false
        el.style.transform = ''
        el.style.zIndex = ''
        el.classList.remove('hand-hover')
      }
      return
    }

    let frameId = 0
    const update = () => {
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = ringX.get()
      const cy = ringY.get()
      const inX = cx >= rect.left && cx <= rect.right
      const inY = cy >= rect.top && cy <= rect.bottom

      if (inX && inY) {
        const px = (cx - rect.left) / rect.width
        const py = (cy - rect.top) / rect.height
        const ry = (px - 0.5) * 2 * TILT_MAX
        const rx = (0.5 - py) * 2 * TILT_MAX
        el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`
        el.style.zIndex = '20'
        if (!tiltActiveRef.current) {
          tiltActiveRef.current = true
          el.classList.add('hand-hover')
        }
      } else if (tiltActiveRef.current) {
        tiltActiveRef.current = false
        el.style.transform = ''
        el.style.zIndex = ''
        el.classList.remove('hand-hover')
      }
    }

    const unsub = ringX.on('change', () => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(update)
    })

    return () => {
      unsub()
      cancelAnimationFrame(frameId)
    }
  }, [isTracking, ringX, ringY])

  return (
    <article
      ref={cardRef}
      className={[
        'card-item',
        isUnlocked ? 'flipped' : '',
        isDeleting ? 'deleting' : '',
        isFlipping ? 'flipping' : '',
      ].filter(Boolean).join(' ')}
      style={{ animationDelay: `${index * 0.04}s` }}
      onClick={handleFlip}
    >
      {isCuratorMode ? (
        <button
          type="button"
          className="card-delete-btn"
          onClick={(event) => {
            event.stopPropagation()
            onDelete(card.id)
          }}
        >
          ×
        </button>
      ) : null}

      <div className="card-inner">
        <div className="card-glare" />
        <div className="card-face card-back">
          <div className="card-back-pattern" />
          <span className="card-monogram">礼</span>
        </div>
        <div className="card-face card-front">
          <div className="card-image-area">
            {card.image ? (
              <img src={card.image} alt={card.title} loading="lazy" />
            ) : (
              <div className="card-image-placeholder">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#b5aa9a" strokeWidth="1.2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 16l5-5 4 4 4-4 5 5" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                </svg>
              </div>
            )}
            {isUnlocked && card.redeemDate && (
              <div className="card-stamp-wrapper">
                <VintageStamp
                  timestamp={new Date(card.redeemDate).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  size="100%"
                  color="#6b4226"
                />
              </div>
            )}
          </div>
          <div className="card-info-area">
            <h3 className="card-title">{card.title}</h3>
            <button
              type="button"
              className="card-view-btn"
              onClick={(e) => {
                e.stopPropagation()
                onViewDetail?.(card.id)
              }}
            >
              查看详情
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function CardGrid({
  cards,
  totalSlots,
  activeGroup,
  isCuratorMode,
  isFiltering,
  deletingCardId,
  onFlip,
  onViewDetail,
  onDelete,
  onOpenDrawer,
}) {
  const shouldFillEmptySlots = activeGroup === '全部'
  const emptyCount = shouldFillEmptySlots
    ? Math.max(0, totalSlots - cards.length - (isCuratorMode ? 1 : 0))
    : 0

  return (
    <div className={`card-grid ${isFiltering ? 'is-filtering' : ''}`}>
      {cards.length === 0 && !isCuratorMode && (
        <div className="card-grid-empty">
          <span className="card-grid-empty-icon">🃏</span>
          <p className="card-grid-empty-text">
            {activeGroup === '全部' ? '当前还没有卡牌，点击右上角「管理」添加' : `「${activeGroup}」分组暂无卡牌`}
          </p>
        </div>
      )}
      {cards.map((card, idx) => {
        const isUnlocked = card.status === 'redeemed' || card.status === 'unlocked'
        const isDel = deletingCardId === card.id
        const cardMeta = card.date ? `${card.group} · ${card.date}` : card.group

        return (
          <LuxuryCard
            key={card.id}
            card={card}
            index={idx}
            isCuratorMode={isCuratorMode}
            isUnlocked={isUnlocked}
            isDeleting={isDel}
            cardMeta={cardMeta}
            onFlip={onFlip}
            onViewDetail={onViewDetail}
            onDelete={onDelete}
          />
        )
      })}

      {Array.from({ length: emptyCount }).map((_, idx) => (
        <div key={`empty-${idx}`} className="card-item empty" style={{ animationDelay: `${(cards.length + idx) * 0.04}s` }}>
          <div className="card-inner">
            <div className="card-face card-back">
              <span className="card-monogram">礼</span>
            </div>
          </div>
        </div>
      ))}

      {isCuratorMode && (
        <button type="button" className="curator-fab" onClick={onOpenDrawer}>
          <span className="curator-fab-icon">+</span>
          <span className="curator-fab-label">新增卡牌</span>
        </button>
      )}
    </div>
  )
}

export default CardGrid
