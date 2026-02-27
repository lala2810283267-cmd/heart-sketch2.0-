/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/* ── Context ── */
const HandCtx = createContext({
  ringX: null,
  ringY: null,
  isTracking: false,
  isPinching: false,
})

export const useHandTracking = () => useContext(HandCtx)

/* ── CDN Loader ── */
const SCRIPTS = [
  'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
  'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
]

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
    const s = document.createElement('script')
    s.src = src
    s.crossOrigin = 'anonymous'
    s.onload = resolve
    s.onerror = () => reject(new Error(`Failed: ${src}`))
    document.body.appendChild(s)
  })
}

/* ── Toggle Icon SVGs ── */
function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

/* ── Amber Ring Cursor ── */
const MotionDiv = motion.div

function AmberRing({ ringX, ringY, isPinching }) {
  return (
    <MotionDiv
      id="amber-ring"
      className={`amber-ring ${isPinching ? 'pinching' : ''}`}
      style={{ x: ringX, y: ringY }}
    />
  )
}

/* ── Provider ── */
export function HandTrackerProvider({ children }) {
  const [isActive, setIsActive] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPinching, setIsPinching] = useState(false)
  const videoRef = useRef(null)
  const handsRef = useRef(null)
  const cameraRef = useRef(null)
  const lastClickRef = useRef(0)

  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const ringX = useSpring(rawX, { stiffness: 120, damping: 18, mass: 0.4 })
  const ringY = useSpring(rawY, { stiffness: 120, damping: 18, mass: 0.4 })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        for (const src of SCRIPTS) await loadScript(src)
        if (!cancelled) setIsLoaded(true)
      } catch (err) {
        console.error('MediaPipe load error:', err)
      }
    })()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!isLoaded || !isActive || !videoRef.current) return

    if (!handsRef.current) {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55,
      })

      hands.onResults((results) => {
        if (!results.multiHandLandmarks?.length) return
        const lm = results.multiHandLandmarks[0]
        const idx = lm[8]
        const thumb = lm[4]

        const x = (1 - idx.x) * window.innerWidth
        const y = idx.y * window.innerHeight
        rawX.set(x)
        rawY.set(y)

        const dist = Math.hypot(idx.x - thumb.x, idx.y - thumb.y)
        const pinch = dist < 0.05

        setIsPinching(pinch)

        if (pinch) {
          const now = Date.now()
          if (now - lastClickRef.current > 500) {
            lastClickRef.current = now
            const el = document.elementFromPoint(x, y)
            if (el) {
              el.dispatchEvent(new MouseEvent('click', {
                view: window, bubbles: true, cancelable: true,
                clientX: x, clientY: y,
              }))
            }
          }
        }
      })

      handsRef.current = hands
    }

    if (!cameraRef.current && videoRef.current) {
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && handsRef.current) {
            await handsRef.current.send({ image: videoRef.current })
          }
        },
        width: 640,
        height: 480,
      })
      camera.start()
      cameraRef.current = camera
    }

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop()
        cameraRef.current = null
      }
    }
  }, [isLoaded, isActive, rawX, rawY])

  const toggle = useCallback(() => {
    setIsActive((prev) => {
      if (prev) {
        rawX.set(-100)
        rawY.set(-100)
        setIsPinching(false)
      }
      return !prev
    })
  }, [rawX, rawY])

  return (
    <HandCtx.Provider value={{ ringX, ringY, isTracking: isActive, isPinching }}>
      {children}

      <video ref={videoRef} style={{ display: 'none' }} playsInline />

      <button type="button" className="hand-toggle-btn" onClick={toggle} title="手势追踪">
        {isActive ? <EyeIcon /> : <EyeOffIcon />}
        {isActive && <span className="hand-toggle-dot" />}
      </button>

      {isActive && <AmberRing ringX={ringX} ringY={ringY} isPinching={isPinching} />}
    </HandCtx.Provider>
  )
}
