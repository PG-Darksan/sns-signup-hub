import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Info,
  Server,
  Smartphone,
} from 'lucide-react'
import { SIGNUP_TYPE_LABELS } from '../data/snsCatalog'
import type { SnsPlatform, ViewMode } from '../types/sns'
import { getDisplayDomain } from '../utils/url'
import { PlatformMark } from './PlatformMark'

interface PlatformCardProps {
  platform: SnsPlatform
  viewMode: ViewMode
  isCreated: boolean
  isQueued: boolean
  isCopied: boolean
  onToggleCreated: (id: string) => void
  onToggleQueued: (id: string) => void
  onCopyUrl: (platform: SnsPlatform) => void
  onOpenDetail: (platform: SnsPlatform) => void
}

function SignupTypeBadge({ type }: { type: SnsPlatform['signupType'] }) {
  if (type === 'app') {
    return (
      <span className="meta-pill meta-pill-app">
        <Smartphone size={11} />
        {SIGNUP_TYPE_LABELS.app}
      </span>
    )
  }
  if (type === 'federated') {
    return (
      <span className="meta-pill meta-pill-federated">
        <Server size={11} />
        {SIGNUP_TYPE_LABELS.federated}
      </span>
    )
  }
  return <span className="meta-pill meta-pill-web">{SIGNUP_TYPE_LABELS.web}</span>
}

export function PlatformCard({
  platform,
  viewMode,
  isCreated,
  isQueued,
  isCopied,
  onToggleCreated,
  onToggleQueued,
  onCopyUrl,
  onOpenDetail,
}: PlatformCardProps) {
  const domain = getDisplayDomain(platform.signupUrl)

  if (viewMode === 'list') {
    return (
      <article className={`platform-row ${isCreated ? 'is-created' : ''}`}>
        <div className="card-identity">
          <PlatformMark platform={platform} size="sm" />
          <div className="card-title-group">
            <h2 className="card-title">{platform.name}</h2>
            <span className="card-domain">{domain}</span>
          </div>
        </div>

        <p className="row-desc" title={platform.description}>
          {platform.description}
        </p>

        <div className="card-meta-badges">
          <SignupTypeBadge type={platform.signupType} />
          {isCreated && <span className="meta-pill meta-pill-created">作成済み</span>}
          {platform.isCustom && <span className="meta-pill meta-pill-custom">追加</span>}
        </div>

        <div className="row-actions">
          <button
            type="button"
            className={`icon-action-btn ${isCreated ? 'is-active-created' : ''}`}
            onClick={() => onToggleCreated(platform.id)}
            aria-label={`${platform.name}を作成済みに切り替え`}
            aria-pressed={isCreated}
            title={isCreated ? '作成済みを解除' : '作成済みにする'}
          >
            <CheckCircle2 size={16} />
          </button>

          <button
            type="button"
            className={`icon-action-btn ${isQueued ? 'is-active-queued' : ''}`}
            onClick={() => onToggleQueued(platform.id)}
            aria-label={`${platform.name}をあとで作るに切り替え`}
            aria-pressed={isQueued}
            title={isQueued ? 'あとで作るから外す' : 'あとで作るに追加'}
          >
            <Bookmark size={16} fill={isQueued ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            className="icon-action-btn"
            onClick={() => onOpenDetail(platform)}
            aria-label={`${platform.name}の登録メモを見る`}
            title="登録ガイド・詳細"
          >
            <Info size={16} />
          </button>

          <a
            href={platform.signupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            id={`signup-link-${platform.id}`}
          >
            <span>作成へ</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </article>
    )
  }

  return (
    <article className={`platform-card ${isCreated ? 'is-created' : ''}`}>
      <div>
        <div className="card-top">
          <div className="card-identity">
            <PlatformMark platform={platform} size="md" />
            <div className="card-title-group">
              <h2 className="card-title" title={platform.name}>
                {platform.name}
              </h2>
              <span className="card-domain" title={platform.signupUrl}>
                {domain}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={`icon-action-btn ${isCreated ? 'is-active-created' : ''}`}
            onClick={() => onToggleCreated(platform.id)}
            aria-label={`${platform.name}を作成済みに切り替え`}
            aria-pressed={isCreated}
            title={isCreated ? '作成済みを解除' : '作成済みチェック'}
          >
            <CheckCircle2 size={18} />
          </button>
        </div>

        <div className="card-meta-badges" style={{ marginTop: 12 }}>
          <SignupTypeBadge type={platform.signupType} />
          {isCreated && <span className="meta-pill meta-pill-created">作成済み</span>}
          {platform.isCustom && <span className="meta-pill meta-pill-custom">カスタム追加</span>}
        </div>

        <p className="card-desc" style={{ marginTop: 10 }}>
          {platform.description}
        </p>
      </div>

      <div className="card-footer">
        <a
          href={platform.signupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary signup-cta"
          id={`signup-link-${platform.id}`}
        >
          <span>{platform.signupType === 'app' ? '公式・アプリ登録へ' : 'アカウント作成へ'}</span>
          <ExternalLink size={14} />
        </a>

        <div className="card-icon-actions">
          <button
            type="button"
            className={`icon-action-btn ${isQueued ? 'is-active-queued' : ''}`}
            onClick={() => onToggleQueued(platform.id)}
            aria-label={`${platform.name}をあとで作るに切り替え`}
            aria-pressed={isQueued}
            title={isQueued ? 'あとで作るから外す' : 'あとで作るに追加'}
          >
            <Bookmark size={16} fill={isQueued ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            className="icon-action-btn"
            onClick={() => onCopyUrl(platform)}
            aria-label={`${platform.name}の登録URLをコピー`}
            title="登録URLをコピー"
          >
            {isCopied ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
          </button>

          <button
            type="button"
            className="icon-action-btn"
            onClick={() => onOpenDetail(platform)}
            aria-label={`${platform.name}の詳細を見る`}
            title="登録ポイント・詳細"
          >
            <Info size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}
