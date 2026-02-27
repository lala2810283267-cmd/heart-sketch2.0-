import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import VintageStamp from './VintageStamp'

const PLATFORMS = [
  { keywords: ['taobao.com', 'tb.cn', 'm.tb.cn'], name: '淘宝', icon: '🛒' },
  { keywords: ['tmall.com'], name: '天猫', icon: '😺' },
  { keywords: ['jd.com'], name: '京东', icon: '🐕' },
  { keywords: ['pinduoduo.com', 'yangkeduo.com'], name: '拼多多', icon: '🍊' },
  { keywords: ['amazon.com', 'amazon.cn'], name: '亚马逊', icon: '📦' },
  { keywords: ['xiaohongshu.com', 'xhslink.com'], name: '小红书', icon: '📕' },
  { keywords: ['dewu.com', 'poizon.com'], name: '得物', icon: '👟' },
  { keywords: ['douyin.com'], name: '抖音商城', icon: '🎵' },
  { keywords: ['1688.com'], name: '1688', icon: '🏭' },
  { keywords: ['vip.com'], name: '唯品会', icon: '💎' },
  { keywords: ['suning.com'], name: '苏宁', icon: '🏪' },
  { keywords: ['kaola.com'], name: '考拉海购', icon: '🐨' },
  { keywords: ['mi.com', 'xiaomi.com'], name: '小米商城', icon: '📱' },
]

function detectPlatform(url) {
  if (!url) return null
  const lower = url.toLowerCase()
  for (const p of PLATFORMS) {
    if (p.keywords.some((k) => lower.includes(k))) {
      return { name: p.name, icon: p.icon }
    }
  }
  try {
    const host = new URL(url).hostname.replace('www.', '')
    return { name: host, icon: '🔗' }
  } catch {
    return { name: '外部链接', icon: '🔗' }
  }
}

function CardDetailModal({ cards, initialIndex, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex ?? 0)
  const startXRef = useRef(0)

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => (i > 0 ? i - 1 : cards.length - 1))
  }, [cards.length])

  const goNext = useCallback(() => {
    setCurrentIndex((i) => (i < cards.length - 1 ? i + 1 : 0))
  }, [cards.length])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, goPrev, goNext])

  const handleTouchStart = useCallback((e) => {
    startXRef.current = e.touches[0].clientX
  }, [])

  const handleTouchEnd = useCallback((e) => {
    const dx = e.changedTouches[0].clientX - startXRef.current
    if (Math.abs(dx) > 50) {
      if (dx > 0) goPrev()
      else goNext()
    }
  }, [goPrev, goNext])

  const card = cards[currentIndex]
  if (!card) return null

  const cardMeta = card.date ? `${card.group} · ${card.date}` : card.group

  const thankYou = card.message || '感谢你一直以来的陪伴与付出，这份小礼物送给最特别的你 ♡'
  const platform = useMemo(() => detectPlatform(card.link), [card.link])
  const hasLink = Boolean(card.link)

  return (
    <div className="card-detail-overlay" onClick={onClose}>
      <div
        className="card-detail-container"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="card-detail-card">
          <button type="button" className="card-detail-close" onClick={onClose}>×</button>

          <div className="card-detail-image-area">
            {card.image ? (
              <img src={card.image} alt={card.title} />
            ) : (
              <div className="card-detail-image-placeholder">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#b5aa9a" strokeWidth="1.2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 16l5-5 4 4 4-4 5 5" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                </svg>
                <span className="card-detail-image-hint">上传礼品图片</span>
              </div>
            )}
            {card.redeemDate && (
              <div className="card-detail-stamp-wrapper">
                <VintageStamp
                  timestamp={new Date(card.redeemDate).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                  size="100%"
                  color="#6b4226"
                />
              </div>
            )}
          </div>

          <div className="card-detail-info">
            <h2 className="card-detail-title">{card.title}</h2>

            <p className="card-detail-thanks">{thankYou}</p>

            <div className="card-detail-link-module">
              {hasLink ? (
                <>
                  <span className="card-detail-platform-badge">
                    <span className="platform-icon">{platform?.icon}</span>
                    <span className="platform-name">{platform?.name}</span>
                  </span>
                  <a
                    href={card.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-detail-view-btn"
                  >
                    前往购买 ↗
                  </a>
                </>
              ) : (
                <span className="card-detail-no-link">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                  </svg>
                  暂无购买链接
                </span>
              )}
            </div>
          </div>
        </div>

        {cards.length > 1 && (
          <div className="card-detail-dots">
            {cards.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`card-detail-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`第 ${idx + 1} 张`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CardDetailModal
