import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

const PHASE = { idle: 'idle', cranking: 'cranking', rolling: 'rolling', reveal: 'reveal' }

function CapsuleBall({ card, index, isRevealed, onClick }) {
  const hue = (index * 47 + 30) % 360

  if (isRevealed) {
    return (
      <button
        type="button"
        className="capsule-ball opened"
        style={{ '--ball-color': `hsl(${hue}, 25%, 88%)`, animationDelay: `${index * 0.06}s` }}
        onClick={() => onClick(card)}
        title={card.title}
      >
        <span className="capsule-emoji">
          {card.image ? <img src={card.image} alt={card.title} /> : '🎁'}
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      className="capsule-ball silhouette"
      style={{ '--ball-color': `hsl(${hue}, 10%, 78%)`, animationDelay: `${index * 0.06}s` }}
      disabled
      title="???"
    >
      <span className="capsule-silhouette">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" opacity="0.3">
          <circle cx="12" cy="12" r="10" />
        </svg>
      </span>
    </button>
  )
}

function CapsuleDetailPopup({ card, position, onClose }) {
  if (!card) return null

  return (
    <div className="capsule-detail-popup" onClick={onClose}>
      <div
        className="capsule-detail-content"
        onClick={(e) => e.stopPropagation()}
        style={position ? { '--popup-x': `${position.x}px`, '--popup-y': `${position.y}px` } : {}}
      >
        <div className="capsule-detail-header">
          <span className="capsule-detail-emoji">
            {card.image ? <img src={card.image} alt={card.title} /> : '🎁'}
          </span>
          <div className="capsule-detail-text">
            <h4 className="capsule-detail-title">{card.title}</h4>
            <span className="capsule-detail-group">{card.group}</span>
          </div>
          <button type="button" className="capsule-detail-close" onClick={onClose}>×</button>
        </div>
        <p className="capsule-detail-desc">
          {card.message || `恭喜获得「${card.title}」！这是属于你的小惊喜。`}
        </p>
        {card.link && (
          <a href={card.link} target="_blank" rel="noopener noreferrer" className="capsule-detail-link" onClick={(e) => e.stopPropagation()}>
            查看商品 ↗
          </a>
        )}
      </div>
    </div>
  )
}

function GachaponMachine({ phase, onCrank }) {
  const isSpinning = phase !== PHASE.idle

  const handleTwist = () => {
    if (isSpinning) return
    onCrank()
  }

  return (
    <div className="gachapon-machine">
      <svg width="260" height="300" viewBox="0 0 260 300" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="domeGlass" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(130 110) rotate(90) scale(90)">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="1" stopColor="#F7F2EA" stopOpacity="0.7" />
          </radialGradient>
          <linearGradient id="bodyGold" x1="40" y1="170" x2="220" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#E2C18D" />
            <stop offset="1" stopColor="#D4B483" />
          </linearGradient>
          <linearGradient id="bodyBrown" x1="60" y1="205" x2="200" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#B48759" />
            <stop offset="1" stopColor="#8C5D33" />
          </linearGradient>
        </defs>

        {/* 顶部圆盖 */}
        <ellipse cx="130" cy="40" rx="52" ry="18" fill="#D4B483" />

        {/* 玻璃罩 + 内部扭蛋 */}
        <motion.g animate={isSpinning ? { x: [0, -2, 2, -2, 0] } : {}} transition={{ duration: 0.5 }}>
          <path
            d="M50 120C50 71 84 35 130 35C176 35 210 71 210 120C210 151 196 168 188 175H72C64 168 50 151 50 120Z"
            fill="url(#domeGlass)"
            stroke="#D4B483"
            strokeWidth="2"
          />

          {/* 高光弧形 */}
          <path
            d="M78 70C94 58 111 53 130 53"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
          <path
            d="M78 85C94 77 109 74 124 73"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />

          {/* 内部彩色扭蛋小球 */}
          <motion.g
            animate={
              isSpinning
                ? { y: [0, -6, 0], transition: { duration: 0.6, repeat: Infinity, repeatType: 'mirror' } }
                : {}
            }
          >
            <circle cx="96" cy="135" r="16" fill="#A8DADC" />
            <circle cx="126" cy="138" r="16" fill="#FFB7B2" />
            <circle cx="156" cy="135" r="16" fill="#B2CEFE" />
            <circle cx="84" cy="118" r="16" fill="#C8A5E8" />
            <circle cx="114" cy="118" r="16" fill="#FFE0B2" />
            <circle cx="144" cy="118" r="16" fill="#B5E4C7" />
          </motion.g>
        </motion.g>

        {/* 中部金色腰带 */}
        <path
          d="M52 170C60 160 76 155 92 153H168C184 155 200 160 208 170V196C200 206 184 212 168 214H92C76 212 60 206 52 196V170Z"
          fill="url(#bodyGold)"
        />
        <text
          x="130"
          y="190"
          textAnchor="middle"
          fill="#6B4A2F"
          style={{ fontSize: '18px', fontFamily: 'serif', fontStyle: 'italic', letterSpacing: '4px' }}
        >
          扭蛋机
        </text>

        {/* 下半部分圆润棕色机身 */}
        <path
          d="M60 190C60 220 80 252 130 252C180 252 200 220 200 190V215C200 247 173 270 130 270C87 270 60 247 60 215V190Z"
          fill="url(#bodyBrown)"
        />

        {/* 出蛋口 */}
        <path
          d="M104 248C104 236 114 227 130 227C146 227 156 236 156 248C156 260 104 260 104 248Z"
          fill="#5D4037"
        />

        {/* 右侧摇杆 */}
        <motion.g
          style={{ cursor: 'pointer', transformOrigin: '206px 196px' }}
          whileHover={{ scale: 1.06 }}
          onClick={handleTwist}
          animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
          transition={{ duration: 0.6 }}
        >
          <rect x="192" y="188" width="18" height="12" rx="3" fill="#A67C52" />
          <path
            d="M206 176C212 176 217 181 217 188V204C217 211 212 216 206 216V176Z"
            fill="#D4B483"
          />
          <circle cx="206" cy="176" r="6" fill="#CFA76D" />
        </motion.g>

        {/* 掉落的扭蛋动画 */}
        {isSpinning && (
          <motion.circle
            initial={{ cy: 230, cx: 130, opacity: 0 }}
            animate={{ cy: 282, opacity: [0, 1, 1, 0] }}
            transition={{ delay: 0.5, duration: 0.5 }}
            r="13"
            fill="#B2CEFE"
          />
        )}
      </svg>
    </div>
  )
}

function RevealOverlay({ card, onClose }) {
  if (!card) return null
  return (
    <div className="gachapon-reveal-overlay" onClick={onClose}>
      <div className="gachapon-reveal-card" onClick={(e) => e.stopPropagation()}>
        <div className="reveal-pop-effect" />
        <div className="gachapon-reveal-image">
          {card.image ? <img src={card.image} alt={card.title} /> : <span className="gachapon-reveal-emoji">🎁</span>}
        </div>
        <h3 className="gachapon-reveal-title">{card.title}</h3>
        <p className="gachapon-reveal-group">{card.group}</p>
        {card.link && (
          <a href={card.link} target="_blank" rel="noopener noreferrer" className="gachapon-reveal-link" onClick={(e) => e.stopPropagation()}>
            查看商品 ↗
          </a>
        )}
        <button type="button" className="gachapon-reveal-close" onClick={onClose}>收下啦</button>
      </div>
    </div>
  )
}

function triggerHaptic(pattern) {
  try { navigator?.vibrate?.(pattern) } catch { /* unsupported */ }
}

function GachaponView({ cards, onFlip }) {
  const [phase, setPhase] = useState(PHASE.idle)
  const [revealCard, setRevealCard] = useState(null)
  const [rollingBall, setRollingBall] = useState(null)
  const [detailCard, setDetailCard] = useState(null)
  const [lastRevealed, setLastRevealed] = useState(null)
  const exitRef = useRef(null)

  const lockedCards = cards.filter((c) => c.status === 'locked')
  const openedCount = cards.filter((c) => c.status !== 'locked').length

  const handleCrank = useCallback(() => {
    if (phase !== PHASE.idle || lockedCards.length === 0) return

    const randomCard = lockedCards[Math.floor(Math.random() * lockedCards.length)]
    setPhase(PHASE.cranking)
    triggerHaptic([30, 50, 30])

    window.setTimeout(() => {
      setRollingBall(randomCard)
      setPhase(PHASE.rolling)
      triggerHaptic([15, 30, 15, 30, 15])

      window.setTimeout(() => {
        setPhase(PHASE.reveal)
        setRevealCard(randomCard)
        setLastRevealed(randomCard.title)
        onFlip(randomCard.id)
        setRollingBall(null)
        triggerHaptic([50])
      }, 1200)
    }, 800)
  }, [phase, lockedCards, onFlip])

  const handleCloseReveal = useCallback(() => {
    setRevealCard(null)
    setPhase(PHASE.idle)
  }, [])

  const handleCapsuleClick = useCallback((card) => {
    setDetailCard(card)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setDetailCard(null)
  }, [])

  useEffect(() => {
    if (phase === PHASE.idle) {
      setRollingBall(null)
    }
  }, [phase])

  const hintText = lockedCards.length > 0
    ? `还有 ${lockedCards.length} 个扭蛋等你开启`
    : null
  const isAllDone = lockedCards.length === 0
  const congratsText = lastRevealed
    ? `恭喜获得新收藏「${lastRevealed}」！`
    : '所有扭蛋已开完，集齐啦！'

  return (
    <div className="gachapon-view">
      <div className="gachapon-stage">
        <GachaponMachine phase={phase} onCrank={handleCrank} />

        {rollingBall && (
          <div className="gachapon-rolling-ball" ref={exitRef}>
            <span className="capsule-question">!</span>
          </div>
        )}

        <div className={`gachapon-hint ${isAllDone ? 'congrats' : ''}`}>
          {isAllDone ? congratsText : hintText}
        </div>
      </div>

      <div className="gachapon-collection">
        <h4 className="gachapon-collection-title">
          扭蛋一览 <span className="gachapon-collection-count">{openedCount}/{cards.length}</span>
        </h4>
        <div className="capsule-grid">
          {cards.map((card, idx) => (
            <CapsuleBall
              key={card.id}
              card={card}
              index={idx}
              isRevealed={card.status !== 'locked'}
              onClick={handleCapsuleClick}
            />
          ))}
        </div>
      </div>

      {revealCard && <RevealOverlay card={revealCard} onClose={handleCloseReveal} />}
      {detailCard && <CapsuleDetailPopup card={detailCard} onClose={handleCloseDetail} />}
    </div>
  )
}

export default GachaponView
