import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { CATEGORIES, REGION_LABELS, SIGNUP_TYPE_LABELS } from '../data/snsCatalog'
import type { SnsPlatform } from '../types/sns'
import { PlatformMark } from './PlatformMark'

interface PlatformDetailModalProps {
  platform: SnsPlatform | null
  isCreated: boolean
  isQueued: boolean
  isCopied: boolean
  onClose: () => void
  onToggleCreated: (id: string) => void
  onToggleQueued: (id: string) => void
  onCopyUrl: (platform: SnsPlatform) => void
  onDeleteCustom: (id: string) => void
}

export function PlatformDetailModal({
  platform,
  isCreated,
  isQueued,
  isCopied,
  onClose,
  onToggleCreated,
  onToggleQueued,
  onCopyUrl,
  onDeleteCustom,
}: PlatformDetailModalProps) {
  useEffect(() => {
    if (!platform) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [platform, onClose])

  if (!platform) return null

  const category = CATEGORIES.find((item) => item.id === platform.category)

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="card-identity">
            <PlatformMark platform={platform} size="lg" />
            <div>
              <h2 id="detail-modal-title" className="modal-title">
                {platform.name}
              </h2>
              <div className="card-meta-badges" style={{ marginTop: 6 }}>
                {category && <span className="meta-pill meta-pill-web">{category.label}</span>}
                <span className="meta-pill meta-pill-web">
                  {SIGNUP_TYPE_LABELS[platform.signupType]}
                </span>
                <span className="meta-pill meta-pill-web">{REGION_LABELS[platform.region]}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="icon-action-btn"
            onClick={onClose}
            aria-label="閉じる"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.93rem' }}>
          {platform.description}
        </p>

        <div className="detail-section">
          <span className="detail-label">アカウント作成のポイント</span>
          <div className="detail-box">{platform.signupNote}</div>
        </div>

        <div className="detail-section">
          <span className="detail-label">登録時に必要なもの・連携</span>
          <div className="req-chips">
            {platform.requirements.map((req) => (
              <span key={req} className="req-chip">
                {req}
              </span>
            ))}
          </div>
        </div>

        <div className="detail-section">
          <span className="detail-label">アカウント作成ページ URL</span>
          <div className="detail-url-row">
            <span className="detail-url-text" title={platform.signupUrl}>
              {platform.signupUrl}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onCopyUrl(platform)}
            >
              {isCopied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              <span>{isCopied ? 'コピー済み' : 'コピー'}</span>
            </button>
          </div>
        </div>

        <div className="modal-actions">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn ${isCreated ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onToggleCreated(platform.id)}
            >
              <CheckCircle2 size={15} />
              <span>{isCreated ? '作成済み' : '作成済みにする'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onToggleQueued(platform.id)}
            >
              <Bookmark size={15} fill={isQueued ? 'currentColor' : 'none'} />
              <span>{isQueued ? 'キュー登録中' : 'あとで作る'}</span>
            </button>

            {platform.isCustom && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  onDeleteCustom(platform.id)
                  onClose()
                }}
              >
                <Trash2 size={15} />
                <span>削除</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <a
              href={platform.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Globe size={15} />
              <span>公式サイト</span>
            </a>

            <a
              href={platform.signupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <span>登録ページを開く</span>
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
