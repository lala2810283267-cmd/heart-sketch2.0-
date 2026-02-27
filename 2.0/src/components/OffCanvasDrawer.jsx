import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'

function OffCanvasDrawer({ isOpen, onClose, title, children }) {
  const MotionDiv = motion.div
  const MotionAside = motion.aside

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <MotionDiv
            className="archive-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
            onClick={onClose}
          />

          <MotionAside
            className="archive-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.46, ease: [0.22, 0.61, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            {children}
          </MotionAside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

export default OffCanvasDrawer
