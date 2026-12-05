import { Bookmark, CheckCircle2, Moon, Plus, Sun } from 'lucide-react'

interface HeaderProps {
  createdCount: number
  totalCount: number
  queuedCount: number
  theme: 'light' | 'dark'
  isAdFree: boolean
  onToggleTheme: () => void
  onOpenQueue: () => void
  onOpenAddCustom: () => void
  onOpenAd: () => void
}

export function Header({
  createdCount,
  totalCount,
  queuedCount,
  theme,
  isAdFree,
  onToggleTheme,
  onOpenQueue,
  onOpenAddCustom,
  onOpenAd,
}: HeaderProps) {
  const ratio = totalCount > 0 ? Math.round((createdCount / totalCount) * 100) : 0

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <div className="brand-emblem" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 17L17 7M17 7H9M17 7V15"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">SNS Signup Hub</span>
            <span className="brand-sub">公式アカウント作成ポータル</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            id="header-progress-btn"
            className="progress-chip"
            onClick={onOpenQueue}
            title="作成済みとあとで作るリストを開く"
          >
            <CheckCircle2 size={15} color="var(--success)" />
            <span>
              {createdCount} / {totalCount}
            </span>
            <span className="progress-bar-mini" aria-hidden="true">
              <span
                className="progress-bar-mini-fill"
                style={{ width: `${ratio}%` }}
              />
            </span>
          </button>

          <button
            type="button"
            id="header-queue-btn"
            className="btn btn-secondary"
            onClick={onOpenQueue}
            aria-label={`あとで作るリスト（${queuedCount}件）`}
          >
            <Bookmark size={15} />
            <span className="btn-label-hide-sm">あとで作る</span>
            {queuedCount > 0 && <span className="count-badge">{queuedCount}</span>}
          </button>

          <button
            type="button"
            id="header-add-custom-btn"
            className="btn btn-primary"
            onClick={onOpenAddCustom}
          >
            <Plus size={16} />
            <span className="btn-label-hide-sm">SNSを追加</span>
          </button>

          {!isAdFree && (
            <button
              type="button"
              id="header-ad-btn"
              className="ad-header-btn"
              onClick={onOpenAd}
              aria-label="広告：HisatorNotebook のご紹介を見る"
              title="広告：HisatorNotebook のご紹介を見る"
            >
              <img
                className="ad-header-logo"
                src="./hisator-logo.webp"
                width={20}
                height={20}
                alt=""
                decoding="async"
              />
              <span className="ad-header-name">HisatorNotebook</span>
              <span className="ad-header-tag">広告</span>
            </button>
          )}

          <button
            type="button"
            id="header-theme-toggle"
            className="btn btn-secondary btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
            title={theme === 'dark' ? 'ライトモードへ' : 'ダークモードへ'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </div>
    </header>
  )
}
