import { useMemo } from 'react'
import OffCanvasDrawer from './OffCanvasDrawer'

const ARCHIVE_TIME_FORMATTER = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function formatArchiveDate(redeemDate) {
  const date = new Date(redeemDate)
  if (Number.isNaN(date.getTime())) {
    return '未知时间'
  }
  return ARCHIVE_TIME_FORMATTER.format(date)
}

function ArchiveItem({ item }) {
  return (
    <article className="archive-item">
      <div className="archive-item-thumb-wrap">
        <img src={item.image} alt={item.title} className="archive-item-thumb" loading="lazy" />
      </div>
      <div className="archive-item-content">
        <h3 className="archive-item-title">{item.title}</h3>
        <p className="archive-item-time">{formatArchiveDate(item.redeemDate)}</p>
      </div>
    </article>
  )
}

function HistoryArchive({ isOpen, onClose, cardData }) {
  const historyItems = useMemo(() => {
    return cardData
      .filter((card) => card.status === 'redeemed')
      .sort((a, b) => new Date(b.redeemDate).getTime() - new Date(a.redeemDate).getTime())
  }, [cardData])

  return (
    <OffCanvasDrawer isOpen={isOpen} onClose={onClose} title="历史记录">
      <div className="archive-header">
        <div>
          <div className="archive-overline">回忆手账</div>
          <h2 className="archive-title">历史记录</h2>
        </div>
        <button type="button" className="archive-close" onClick={onClose} aria-label="关闭">
          ×
        </button>
      </div>

      <div className="archive-body">
        {historyItems.length === 0 ? (
          <p className="archive-empty">还没有翻开过的卡牌，你的回忆将会出现在这里。</p>
        ) : (
          <div className="archive-list">
            {historyItems.map((item) => (
              <ArchiveItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </OffCanvasDrawer>
  )
}

export default HistoryArchive
