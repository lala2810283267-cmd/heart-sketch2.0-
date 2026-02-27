import { forwardRef, useImperativeHandle, useRef } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion, useAnimation } from 'framer-motion'

/* ═══════════════════════════════════════════
   SVG Silhouettes — Minimalist Line-Art
   ═══════════════════════════════════════════ */

function PuppySVG() {
  return (
    <svg className="mascot-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="pupFur" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="var(--warm-white)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--camel)" stopOpacity="0.1" />
        </radialGradient>
      </defs>
      <g>
        <ellipse cx="60" cy="78" rx="28" ry="22" fill="var(--camel-light)" />
        <ellipse cx="60" cy="78" rx="28" ry="22" fill="url(#pupFur)" opacity="0.3" />
        <circle cx="60" cy="48" r="22" fill="var(--camel-light)" />
        <circle cx="60" cy="48" r="22" fill="url(#pupFur)" opacity="0.2" />
        <ellipse cx="40" cy="34" rx="10" ry="14" fill="var(--camel)" transform="rotate(-15 40 34)" />
        <ellipse cx="42" cy="35" rx="6" ry="9" fill="var(--camel-light)" transform="rotate(-15 42 35)" opacity="0.6" />
        <ellipse cx="80" cy="34" rx="10" ry="14" fill="var(--camel)" transform="rotate(15 80 34)" />
        <ellipse cx="78" cy="35" rx="6" ry="9" fill="var(--camel-light)" transform="rotate(15 78 35)" opacity="0.6" />
        <circle cx="52" cy="46" r="4" fill="var(--espresso)" />
        <circle cx="68" cy="46" r="4" fill="var(--espresso)" />
        <circle cx="53.5" cy="44.5" r="1.5" fill="white" opacity="0.8" />
        <circle cx="69.5" cy="44.5" r="1.5" fill="white" opacity="0.8" />
        <ellipse cx="60" cy="54" rx="4" ry="3" fill="var(--espresso)" opacity="0.8" />
        <path d="M56 57 Q60 61 64 57" stroke="var(--espresso)" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
        <circle cx="46" cy="52" r="4" fill="var(--camel)" opacity="0.25" />
        <circle cx="74" cy="52" r="4" fill="var(--camel)" opacity="0.25" />
        <ellipse cx="42" cy="96" rx="10" ry="6" fill="var(--camel)" />
        <ellipse cx="78" cy="96" rx="10" ry="6" fill="var(--camel)" />
        <path d="M42 64 Q60 70 78 64" stroke="var(--gold)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="68" r="4" fill="var(--gold)" opacity="0.9" />
        {/* Tail — will wag via CSS */}
        <path className="puppy-tail" d="M88 75 Q96 60 92 50" stroke="var(--camel)" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function KittySVG() {
  return (
    <svg className="mascot-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="catFur" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="var(--warm-white)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--camel)" stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <g>
        {/* Body */}
        <ellipse cx="60" cy="80" rx="26" ry="24" fill="var(--camel-light)" />
        <ellipse cx="60" cy="80" rx="26" ry="24" fill="url(#catFur)" opacity="0.3" />
        {/* Head */}
        <circle cx="60" cy="46" r="20" fill="var(--camel-light)" />
        {/* Pointy ears */}
        <path d="M42 38 L36 16 L52 32 Z" fill="var(--camel)" />
        <path d="M44 36 L39 20 L50 32 Z" fill="var(--camel-light)" opacity="0.5" />
        <path d="M78 38 L84 16 L68 32 Z" fill="var(--camel)" />
        <path d="M76 36 L81 20 L70 32 Z" fill="var(--camel-light)" opacity="0.5" />
        {/* Eyes — almond shaped */}
        <ellipse cx="52" cy="44" rx="4.5" ry="3.5" fill="var(--espresso)" />
        <ellipse cx="68" cy="44" rx="4.5" ry="3.5" fill="var(--espresso)" />
        <ellipse cx="52" cy="43.5" rx="2" ry="1.5" fill="white" opacity="0.6" />
        <ellipse cx="68" cy="43.5" rx="2" ry="1.5" fill="white" opacity="0.6" />
        {/* Nose */}
        <path d="M58 52 L60 50 L62 52 Z" fill="var(--camel-dark)" opacity="0.7" />
        {/* Mouth */}
        <path d="M60 52 Q57 56 54 54" stroke="var(--espresso)" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.4" />
        <path d="M60 52 Q63 56 66 54" stroke="var(--espresso)" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.4" />
        {/* Whiskers */}
        <line x1="30" y1="48" x2="46" y2="50" stroke="var(--camel)" strokeWidth="0.8" opacity="0.3" />
        <line x1="30" y1="54" x2="46" y2="52" stroke="var(--camel)" strokeWidth="0.8" opacity="0.3" />
        <line x1="90" y1="48" x2="74" y2="50" stroke="var(--camel)" strokeWidth="0.8" opacity="0.3" />
        <line x1="90" y1="54" x2="74" y2="52" stroke="var(--camel)" strokeWidth="0.8" opacity="0.3" />
        {/* Paws */}
        <ellipse cx="44" cy="98" rx="9" ry="5" fill="var(--camel)" />
        <ellipse cx="76" cy="98" rx="9" ry="5" fill="var(--camel)" />
        {/* Collar */}
        <path d="M44 62 Q60 68 76 62" stroke="var(--gold)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="60" cy="66" r="3" fill="var(--gold)" opacity="0.9" />
        {/* Tail — elegant curve */}
        <path className="kitty-tail" d="M86 80 Q100 70 96 55 Q94 48 88 52" stroke="var(--camel)" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}

function SnakeSVG() {
  return (
    <svg className="mascot-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--camel-light)" />
          <stop offset="100%" stopColor="var(--camel)" />
        </linearGradient>
      </defs>
      <g>
        {/* Coiled body */}
        <path
          className="snake-body"
          d="M60 100 C30 100, 20 80, 30 65 C40 50, 80 50, 90 65 C100 80, 70 85, 60 75 C50 65, 70 55, 80 60 C90 65, 75 75, 65 70"
          stroke="url(#snakeGrad)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        />
        {/* Belly pattern */}
        <path
          d="M60 100 C30 100, 20 80, 30 65 C40 50, 80 50, 90 65 C100 80, 70 85, 60 75"
          stroke="var(--warm-white)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.25"
        />
        {/* Head */}
        <ellipse cx="65" cy="67" rx="10" ry="8" fill="var(--camel-light)" />
        <ellipse cx="65" cy="67" rx="10" ry="8" fill="var(--camel)" opacity="0.15" />
        {/* Eyes */}
        <circle cx="61" cy="64" r="2.5" fill="var(--espresso)" />
        <circle cx="69" cy="64" r="2.5" fill="var(--espresso)" />
        <circle cx="61.5" cy="63.5" r="1" fill="white" opacity="0.7" />
        <circle cx="69.5" cy="63.5" r="1" fill="white" opacity="0.7" />
        {/* Tongue */}
        <path className="snake-tongue" d="M65 74 L65 80 L62 83 M65 80 L68 83" stroke="var(--danger-red)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        {/* Crown / Gem */}
        <circle cx="65" cy="59" r="3.5" fill="var(--gold)" opacity="0.85" />
        <circle cx="65" cy="59" r="1.8" fill="var(--warm-white)" opacity="0.5" />
        {/* Scale dots */}
        <circle cx="40" cy="72" r="1.5" fill="var(--gold)" opacity="0.2" />
        <circle cx="80" cy="62" r="1.5" fill="var(--gold)" opacity="0.2" />
        <circle cx="55" cy="80" r="1.5" fill="var(--gold)" opacity="0.2" />
        <circle cx="70" cy="78" r="1.2" fill="var(--gold)" opacity="0.15" />
      </g>
    </svg>
  )
}

const SVG_MAP = { puppy: PuppySVG, kitty: KittySVG, snake: SnakeSVG }

/* ═══════════════════════════════════════════
   Idle animation variants per pet type
   ═══════════════════════════════════════════ */
const IDLE_VARIANTS = {
  puppy: {
    idle: {
      rotate: [0, -3, 0, 3, 0],
      transition: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
    },
  },
  kitty: {
    idle: {
      scaleY: [1, 1.02, 1],
      transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
    },
  },
  snake: {
    idle: {
      x: [0, 3, 0, -3, 0],
      y: [0, -1, 0, 1, 0],
      transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
    },
  },
}

/* ═══════════════════════════════════════════
   Action animations (tile "bonk")
   ═══════════════════════════════════════════ */
function getPuppyAction(dx, dy) {
  return {
    keyframes: [
      { x: 0, y: 0, rotate: 0, scale: 1 },
      { x: dx * 0.3, y: dy - 30, rotate: -15, scale: 1.1 },
      { x: dx * 0.7, y: dy - 60, rotate: 10, scale: 0.9 },
      { x: dx, y: dy, rotate: 360, scale: 0.6 },
    ],
    transition: {
      duration: 0.7,
      ease: [0.34, 1.56, 0.64, 1],
      times: [0, 0.3, 0.6, 1],
    },
  }
}

function getKittyAction(dy) {
  return {
    keyframes: [
      { scaleY: 1, y: 0 },
      { scaleY: 1.25, y: dy * 0.15 },
      { scaleY: 1.08, y: dy * 0.05 },
      { scaleY: 1, y: 0 },
    ],
    transition: {
      duration: 0.9,
      ease: [0.22, 0.61, 0.36, 1],
      times: [0, 0.35, 0.7, 1],
    },
  }
}

function getSnakeAction(dx, dy) {
  return {
    keyframes: [
      { x: 0, y: 0, scaleY: 1 },
      { x: dx * 0.1, y: 10, scaleY: 0.85 },
      { x: dx * 0.4, y: dy * 0.5, scaleY: 1.15 },
      { x: dx * 0.8, y: dy - 20, scaleY: 1.1 },
      { x: dx, y: dy, scaleY: 0.7 },
    ],
    transition: {
      duration: 0.85,
      ease: [0.22, 0.61, 0.36, 1],
      times: [0, 0.15, 0.4, 0.7, 1],
    },
  }
}

/* ═══════════════════════════════════════════
   DynamicMascot Component
   ═══════════════════════════════════════════ */
const DynamicMascot = forwardRef(function DynamicMascot({ petType = 'puppy', onClick }, ref) {
  const controls = useAnimation()
  const containerRef = useRef(null)
  const isAnimatingRef = useRef(false)

  const SVGComponent = SVG_MAP[petType] || SVG_MAP.puppy
  const idleVariant = IDLE_VARIANTS[petType] || IDLE_VARIANTS.puppy

  useImperativeHandle(ref, () => ({
    getRect() {
      return containerRef.current?.getBoundingClientRect() ?? null
    },
    async playAction(tileRect) {
      if (isAnimatingRef.current) return
      isAnimatingRef.current = true

      const mascotRect = containerRef.current?.getBoundingClientRect()
      if (!mascotRect) { isAnimatingRef.current = false; return }

      const dx = (tileRect.left + tileRect.width / 2) - (mascotRect.left + mascotRect.width / 2)
      const dy = (tileRect.top + tileRect.height / 2) - (mascotRect.top + mascotRect.height / 2)

      let action
      if (petType === 'puppy') action = getPuppyAction(dx, dy)
      else if (petType === 'kitty') action = getKittyAction(dy)
      else action = getSnakeAction(dx, dy)

      await controls.stop()
      await controls.start({
        ...Object.fromEntries(
          Object.keys(action.keyframes[0]).map((k) => [k, action.keyframes.map((f) => f[k])]),
        ),
        opacity: [1, 1, 1, 0.4],
        transition: action.transition,
      })

      await controls.start({
        x: 0, y: 0, rotate: 0, scale: 1, scaleY: 1, opacity: 1,
        transition: { duration: 0, ease: 'linear' },
      })

      controls.start(idleVariant.idle)
      isAnimatingRef.current = false
    },
    restartIdle() {
      isAnimatingRef.current = false
      controls.start(idleVariant.idle)
    },
  }), [controls, petType, idleVariant])

  return (
    <motion.button
      ref={containerRef}
      type="button"
      className={`mascot mascot-${petType}`}
      aria-label="小宠物"
      onClick={onClick}
      animate={controls}
      initial={false}
      onAnimationComplete={() => {
        if (!isAnimatingRef.current) {
          controls.start(idleVariant.idle)
        }
      }}
      style={{ transformOrigin: 'center bottom' }}
    >
      <div className="mascot-pulse" />
      <SVGComponent />
    </motion.button>
  )
})

export default DynamicMascot
