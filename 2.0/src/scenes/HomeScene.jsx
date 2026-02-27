import { useRef, useEffect, useCallback, useState, useMemo } from 'react'
import DynamicMascot from '../components/DynamicMascot'

/* ── Time Greeting ── */
function getGreeting() {
  const h = new Date().getHours()
  if (h < 6) return { text: '夜深了', sub: '还不睡吗 💤' }
  if (h < 11) return { text: '早上好', sub: '新的一天开始了 ☀️' }
  if (h < 14) return { text: '中午好', sub: '记得吃饭哦 🍱' }
  if (h < 18) return { text: '下午好', sub: '来点小惊喜吧 🌤️' }
  return { text: '晚上好', sub: '一起放松一下 🌙' }
}

/* ── SVG Tile Icons ── */
const CardDeckIcon = () => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="8" width="34" height="42" rx="6" fill="var(--camel-light)" opacity="0.5" />
    <rect x="14" y="4" width="34" height="42" rx="6" fill="var(--sand-warm)" stroke="var(--camel)" strokeWidth="1.5" />
    <path d="M31 18 L26 27 L36 27 Z" fill="var(--gold)" opacity="0.8" />
    <circle cx="31" cy="33" r="2.5" fill="var(--camel)" opacity="0.4" />
    <line x1="24" y1="38" x2="38" y2="38" stroke="var(--camel)" strokeWidth="1.2" strokeLinecap="round" opacity="0.3" />
  </svg>
)

const SurpriseBoxIcon = () => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="22" width="40" height="28" rx="6" fill="var(--camel-light)" opacity="0.5" />
    <rect x="8" y="22" width="40" height="28" rx="6" fill="var(--sand-warm)" stroke="var(--camel)" strokeWidth="1.5" />
    <rect x="6" y="16" width="44" height="10" rx="5" fill="var(--sand)" stroke="var(--camel)" strokeWidth="1.5" />
    <rect x="24" y="16" width="8" height="34" fill="var(--gold)" opacity="0.4" rx="2" />
    <circle cx="28" cy="16" r="3" fill="var(--gold)" opacity="0.8" />
    <path d="M28 16 C28 16 20 8 16 10 C13 12 17 16 22 16" stroke="var(--camel-dark)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M28 16 C28 16 36 8 40 10 C43 12 39 16 34 16" stroke="var(--camel-dark)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
  </svg>
)

const PartyIcon = () => (
  <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 48 L28 10 L38 48 Z" fill="var(--camel-light)" opacity="0.5" />
    <path d="M18 48 L28 10 L38 48 Z" fill="var(--sand-warm)" stroke="var(--camel)" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="28" cy="10" r="3.5" fill="var(--gold)" opacity="0.8" />
    <circle cx="16" cy="16" r="1.8" fill="var(--camel)" opacity="0.4" />
    <circle cx="40" cy="18" r="1.5" fill="var(--gold)" opacity="0.5" />
    <circle cx="13" cy="26" r="1.2" fill="var(--gold-light)" opacity="0.4" />
    <circle cx="44" cy="12" r="1.5" fill="var(--camel-light)" opacity="0.5" />
  </svg>
)

const TILE_ICONS = { cardDeck: CardDeckIcon, surprise: SurpriseBoxIcon, party: PartyIcon }
const TILE_DESCS = {
  cardDeck: '翻开属于你的专属卡牌',
  surprise: '每次都是未知的惊喜',
  party: '记录我们的重要时刻',
}

const TILES = [
  { id: 'cardDeck', label: '卡牌集' },
  { id: 'surprise', label: '惊喜盒' },
  { id: 'party', label: '纪念日' },
]

/* ── Particles ── */
function Particles() {
  const containerRef = useRef(null)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('div')
      p.className = 'particle'
      p.style.left = `${Math.random() * 100}%`
      p.style.bottom = `${-(Math.random() * 20)}%`
      p.style.animationDelay = `${Math.random() * 8}s`
      p.style.animationDuration = `${6 + Math.random() * 6}s`
      const size = `${2 + Math.random() * 3}px`
      p.style.width = size
      p.style.height = size
      container.appendChild(p)
    }
    return () => { container.innerHTML = '' }
  }, [])
  return <div ref={containerRef} className="particles-container" />
}


/* ═══════════════════════════════════════════
   HOME SCENE
   ═══════════════════════════════════════════ */
const PET_OPTIONS = [
  { type: 'puppy', label: '小狗', emoji: '🐶' },
  { type: 'kitty', label: '小猫', emoji: '🐱' },
  { type: 'snake', label: '小蛇', emoji: '🐍' },
]

function HomeScene({ active, onNavigate, currentPerson, persons, onChangePetType }) {
  const mascotRef = useRef(null)
  const tileRefs = useRef({})
  const [mascotReady, setMascotReady] = useState(false)
  const [showPetPicker, setShowPetPicker] = useState(false)
  const pendingNavRef = useRef(null)

  const petType = currentPerson?.petType || 'puppy'
  const greeting = useMemo(() => getGreeting(), [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMascotReady(true)
      mascotRef.current?.restartIdle()
    }, 1200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (active && mascotRef.current) {
      mascotRef.current.restartIdle()
    }
  }, [active])

  const handleTileClick = useCallback((tileId) => {
    if (pendingNavRef.current) return
    pendingNavRef.current = tileId

    const tileEl = tileRefs.current[tileId]
    const mascot = mascotRef.current

    if (mascot && tileEl) {
      const tileRect = tileEl.getBoundingClientRect()

      tileEl.style.transition = 'none'
      tileEl.style.transform = 'translateY(-8px) scale(1.04)'
      tileEl.style.boxShadow = '0 12px 40px rgba(212,168,83,0.25), 0 0 60px rgba(212,168,83,0.15)'

      mascot.playAction(tileRect).then(() => {
        onNavigate(tileId)
        window.setTimeout(() => {
          if (tileEl) {
            tileEl.style.transition = ''
            tileEl.style.transform = ''
            tileEl.style.boxShadow = ''
          }
          pendingNavRef.current = null
        }, 1200)
      })
    } else {
      onNavigate(tileId)
      pendingNavRef.current = null
    }
  }, [onNavigate])

  const handleMascotClick = useCallback(() => {
    setShowPetPicker((prev) => !prev)
  }, [])

  const handlePetSelect = useCallback((type) => {
    if (onChangePetType) onChangePetType(type)
    setShowPetPicker(false)
  }, [onChangePetType])

  return (
    <section className={`scene home-scene ${active ? 'active' : ''}`}>
      <div className="home-bg-gradient" />
      <Particles />

      <div className="home-content">
        <div className="home-greeting">
          <h1 className="greeting-text">{greeting.text}</h1>
          <p className="greeting-sub">{greeting.sub}</p>
        </div>

        <div className="home-brand">
          <span className="brand-mark">礼物交换机</span>
          <span className="brand-sub">属于我们的小惊喜 ♡</span>
        </div>

        <div className="tiles-container">
          {TILES.map((tile) => {
            const IconComponent = TILE_ICONS[tile.id]
            return (
              <button
                key={tile.id}
                type="button"
                className="tile"
                ref={(el) => { tileRefs.current[tile.id] = el }}
                onClick={() => handleTileClick(tile.id)}
              >
                <span className="tile-icon" aria-hidden="true">
                  <IconComponent />
                </span>
                <span className="tile-label">{tile.label}</span>
                <span className="tile-desc">{TILE_DESCS[tile.id]}</span>
                {tile.id === 'cardDeck' && persons && persons.length > 0 && (
                  <div className="tile-person-row">
                    {persons.slice(0, 4).map((p) => (
                      <span key={p.id} className="tile-person-dot" title={p.name}>
                        {p.name.charAt(0)}
                      </span>
                    ))}
                    {persons.length > 4 && <span className="tile-person-dot tile-person-more">+{persons.length - 4}</span>}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className={`mascot-wrap ${mascotReady ? 'mascot-visible' : 'mascot-entering'}`}>
        <DynamicMascot
          ref={mascotRef}
          petType={petType}
          onClick={handleMascotClick}
        />
        <span className="mascot-hint">点击切换宠物</span>
        {showPetPicker && (
          <div className="pet-picker">
            {PET_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                className={`pet-picker-btn ${opt.type === petType ? 'active' : ''}`}
                onClick={() => handlePetSelect(opt.type)}
              >
                <span className="pet-picker-emoji">{opt.emoji}</span>
                <span className="pet-picker-label">{opt.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default HomeScene
