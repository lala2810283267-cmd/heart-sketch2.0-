import { useState, useCallback, useMemo } from 'react'
import { drawSurprise, RARITY_CONFIG, GAME_CONFIG, canOpenSurprise, SURPRISE_POOL } from '../services/storage'

const PHASE_IDLE = 'idle'
const PHASE_SHAKING = 'shaking'
const PHASE_OPENING = 'opening'
const PHASE_REVEAL = 'reveal'

function GiftBoxSVG({ phase }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="gift-box-svg">
      <rect x="30" y="90" width="140" height="100" rx="14" fill="var(--camel-light)" stroke="var(--camel)" strokeWidth="2" />
      <rect x="30" y="90" width="140" height="100" rx="14" fill="url(#boxTex)" opacity="0.12" />
      <rect x="88" y="90" width="24" height="100" rx="2" fill="var(--gold)" opacity="0.4" />
      <g className={`gift-lid ${phase === PHASE_OPENING ? 'lid-open' : ''}`}>
        <rect x="22" y="72" width="156" height="24" rx="10" fill="var(--sand)" stroke="var(--camel)" strokeWidth="2" />
        <rect x="86" y="72" width="28" height="24" rx="2" fill="var(--gold)" opacity="0.35" />
      </g>
      <path d="M100 72 C100 72 80 46 70 50 C60 54 68 72 80 72" stroke="var(--camel-dark)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M100 72 C100 72 120 46 130 50 C140 54 132 72 120 72" stroke="var(--camel-dark)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="72" r="5" fill="var(--gold)" opacity="0.85" />
      {phase === PHASE_OPENING && (
        <>
          <circle cx="55" cy="48" r="4" fill="var(--gold)" className="confetti-dot c1" />
          <circle cx="145" cy="38" r="3" fill="var(--camel)" className="confetti-dot c2" />
          <circle cx="75" cy="28" r="2.5" fill="var(--gold-light)" className="confetti-dot c3" />
          <circle cx="130" cy="52" r="3" fill="var(--camel-light)" className="confetti-dot c4" />
          <rect x="42" y="36" width="6" height="3" rx="1.5" fill="var(--gold)" transform="rotate(25 45 37.5)" className="confetti-dot c5" />
          <rect x="150" y="46" width="6" height="3" rx="1.5" fill="var(--camel)" transform="rotate(-30 153 47.5)" className="confetti-dot c6" />
        </>
      )}
      <defs>
        <linearGradient id="boxTex" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="white" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--camel-dark)" stopOpacity="0.1" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function RevealCard({ item, onCollect }) {
  if (!item) return null
  const cfg = RARITY_CONFIG[item.rarity]
  return (
    <div className="reveal-card">
      <div className="reveal-glow" />
      <div className="reveal-badge" style={{ background: cfg.color }}>{cfg.label}</div>
      <div className="reveal-emoji">{item.emoji}</div>
      <h3 className="reveal-name">{item.name}</h3>
      <p className="reveal-desc">{item.desc}</p>
      <button type="button" className="reveal-collect-btn" onClick={onCollect}>收入图鉴</button>
    </div>
  )
}

function ProbabilityBar() {
  return (
    <div className="probability-bar">
      <span className="prob-title">掉落概率</span>
      <div className="prob-items">
        {Object.entries(RARITY_CONFIG).map(([key, cfg]) => (
          <div key={key} className="prob-item">
            <span className="prob-dot" style={{ background: cfg.color }} />
            <span className="prob-label">{cfg.label}</span>
            <span className="prob-pct">{cfg.weight}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CollectionItem({ item }) {
  const cfg = RARITY_CONFIG[item.rarity]
  return (
    <div className="collection-item" style={{ borderColor: `color-mix(in srgb, ${cfg.color} 30%, transparent)` }}>
      <div className="collection-emoji">{item.emoji}</div>
      <div className="collection-info">
        <span className="collection-name">{item.name}</span>
        <span className="collection-rarity" style={{ color: cfg.color }}>{cfg.label}</span>
      </div>
    </div>
  )
}

function SurpriseBoxScene({ active, onBackHome, surprises, onSurpriseOpen, onSurpriseCollect, gameState }) {
  const [phase, setPhase] = useState(PHASE_IDLE)
  const [currentItem, setCurrentItem] = useState(null)

  const totalOpened = surprises.length
  const uniqueCount = useMemo(() => {
    const names = new Set(surprises.map((s) => s.name))
    return names.size
  }, [surprises])

  const stats = useMemo(() => {
    const counts = { common: 0, rare: 0, legendary: 0 }
    surprises.forEach((s) => { counts[s.rarity] = (counts[s.rarity] || 0) + 1 })
    return counts
  }, [surprises])

  const affordable = canOpenSurprise(gameState)
  const pityInfo = gameState.pityCounter

  const handleBoxTap = useCallback(() => {
    if (phase !== PHASE_IDLE || !affordable) return

    setPhase(PHASE_SHAKING)
    window.setTimeout(() => {
      setPhase(PHASE_OPENING)
      const item = drawSurprise(gameState.pityCounter)
      const confirmed = onSurpriseOpen(item)
      window.setTimeout(() => {
        setCurrentItem(confirmed || item)
        setPhase(PHASE_REVEAL)
      }, 600)
    }, 800)
  }, [phase, affordable, gameState.pityCounter, onSurpriseOpen])

  const handleCollect = useCallback(() => {
    if (!currentItem) return
    onSurpriseCollect(currentItem)
    setCurrentItem(null)
    setPhase(PHASE_IDLE)
  }, [currentItem, onSurpriseCollect])

  return (
    <section className={`scene surprise-scene ${active ? 'active' : ''}`}>
      <div className="home-bg-gradient" />

      <div className="surprise-page">
        <header className="scene-header">
          <div className="scene-header-left">
            <button type="button" className="back-pill" onClick={onBackHome}>
              <span className="back-arrow">‹</span> 返回
            </button>
          </div>
          <h2 className="scene-title">惊喜盒</h2>
          <div className="scene-header-right">
            <span className="coin-display">🪙 {gameState.coins}</span>
          </div>
        </header>

        <div className="surprise-stats-row">
          <div className="stat-chip">
            <span className="stat-chip-num">{totalOpened}</span>
            <span className="stat-chip-label">已开启</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-num">{uniqueCount}</span>
            <span className="stat-chip-label">已收集</span>
          </div>
          {Object.entries(RARITY_CONFIG).map(([key, cfg]) => (
            <div key={key} className="stat-chip">
              <span className="stat-chip-num" style={{ color: cfg.color }}>{stats[key] || 0}</span>
              <span className="stat-chip-label">{cfg.label}</span>
            </div>
          ))}
        </div>

        <div className="surprise-stage">
          {phase !== PHASE_REVEAL ? (
            <div className="box-area">
              <button
                type="button"
                className={`gift-box-wrap ${phase === PHASE_SHAKING ? 'shaking' : ''} ${phase === PHASE_OPENING ? 'opening' : ''}`}
                onClick={handleBoxTap}
                disabled={phase !== PHASE_IDLE || !affordable}
              >
                <GiftBoxSVG phase={phase} />
                {phase === PHASE_IDLE && (
                  <span className="tap-hint">
                    {affordable ? `轻触开启 · ${GAME_CONFIG.SURPRISE_COIN_COST}🪙` : '金币不足'}
                  </span>
                )}
              </button>
              <div className="pity-indicator">
                <span className="pity-label">保底进度</span>
                <div className="pity-track">
                  <div className="pity-fill" style={{ width: `${(pityInfo / GAME_CONFIG.PITY_THRESHOLD) * 100}%` }} />
                </div>
                <span className="pity-count">{pityInfo}/{GAME_CONFIG.PITY_THRESHOLD}</span>
              </div>
              <ProbabilityBar />
            </div>
          ) : (
            <RevealCard item={currentItem} onCollect={handleCollect} />
          )}
        </div>

        <div className="collection-section">
          <h3 className="collection-title">
            图鉴
            <span className="collection-count">{uniqueCount} / {SURPRISE_POOL.length}</span>
          </h3>
          {surprises.length === 0 ? (
            <p className="collection-empty">还没有开过盲盒，点击上方礼盒试试吧</p>
          ) : (
            <div className="collection-grid">
              {surprises.map((item) => (
                <CollectionItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default SurpriseBoxScene
