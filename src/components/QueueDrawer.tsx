import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Rocket,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SnsPlatform } from '../types/sns'
import { getDisplayDomain } from '../utils/url'
import { PlatformMark } from './PlatformMark'

interface QueueDrawerProps {
  isOpen: boolean
  onClose: () => void
  queuedPlatforms: SnsPlatform[]
  createdPlatforms: SnsPlatform[]
  onToggleQueued: (id: string) => void
  onToggleCreated: (id: string) => void
  onClearQueue: () => void
  onResetCreated: () => void
  onBatchLaunch: (platforms: SnsPlatform[]) => void
  onExportChecklist: () => void
}

export function QueueDrawer({
  isOpen,
  onClose,
  queuedPlatforms,
  createdPlatforms,
  onToggleQueued,
  onToggleCreated,
  onClearQueue,
  onResetCreated,
  onBatchLaunch,
  onExportChecklist,
}: QueueDrawerProps) {
  const [activeTab, setActiveTab] = useState<'queued' | 'created'>('queued')

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const items = activeTab === 'queued' ? queuedPlatforms : createdPlatforms

  return (
    <div
      className="overlay-backdrop drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="queue-drawer-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 id="queue-drawer-title" className="modal-title" style={{ fontSize: '1.05rem' }}>
              マイリスト・進捗管理
            </h2>
            <p className="queue-note">このブラウザに自動保存されます</p>
          </div>
          <button type="button" className="icon-action-btn" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'queued'}
              className={`drawer-tab ${activeTab === 'queued' ? 'active' : ''}`}
              onClick={() => setActiveTab('queued')}
            >
              あとで作る ({queuedPlatforms.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'created'}
              className={`drawer-tab ${activeTab === 'created' ? 'active' : ''}`}
              onClick={() => setActiveTab('created')}
            >
              作成済み ({createdPlatforms.length})
            </button>
          </div>

          {items.length === 0 ? (
            <div className="empty-state" style={{ padding: '36px 18px' }}>
              <h2>{activeTab === 'queued' ? '「あとで作る」は空です' : '作成済みはまだありません'}</h2>
              <p>
                {activeTab === 'queued'
                  ? '各SNSカードのブックマークアイコンを押すか、スターターパックから一括追加できます。'
                  : 'アカウントを作成したら各カードのチェックアイコンを押して進捗を記録できます。'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((platform) => (
                <div key={platform.id} className="queue-item">
                  <div className="queue-item-left">
                    <PlatformMark platform={platform} size="sm" />
                    <div style={{ minWidth: 0 }}>
                      <div className="queue-item-name">{platform.name}</div>
                      <div className="queue-item-sub">{getDisplayDomain(platform.signupUrl)}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                    <a
                      href={platform.signupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                    >
                      <span>開く</span>
                      <ExternalLink size={13} />
                    </a>

                    {activeTab === 'queued' ? (
                      <>
                        <button
                          type="button"
                          className="icon-action-btn"
                          onClick={() => {
                            onToggleCreated(platform.id)
                            onToggleQueued(platform.id)
                          }}
                          title="作成済みに移動"
                          aria-label={`${platform.name}を作成済みに移動`}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-action-btn"
                          onClick={() => onToggleQueued(platform.id)}
                          title="リストから削除"
                          aria-label={`${platform.name}をリストから削除`}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => onToggleCreated(platform.id)}
                        title="作成済みを解除"
                        aria-label={`${platform.name}の作成済みを解除`}
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="drawer-footer">
          {activeTab === 'queued' && queuedPlatforms.length > 0 && (
            <>
              <button
                type="button"
                id="batch-launch-btn"
                className="btn btn-primary"
                onClick={() => onBatchLaunch(queuedPlatforms)}
                style={{ width: '100%' }}
              >
                <Rocket size={15} />
                <span>登録ページをまとめて開く（最大5件ずつ）</span>
              </button>
              <p className="queue-note">
                ※ ブラウザのポップアップブロックが有効な場合、複数タブを許可してからお試しください。
              </p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClearQueue}
                style={{ width: '100%' }}
              >
                <Trash2 size={14} />
                <span>あとで作るリストを空にする</span>
              </button>
            </>
          )}

          {activeTab === 'created' && createdPlatforms.length > 0 && (
            <>
              <button
                type="button"
                id="export-checklist-btn"
                className="btn btn-secondary"
                onClick={onExportChecklist}
                style={{ width: '100%' }}
              >
                <ClipboardList size={15} />
                <span>作成済みリストをMarkdownでコピー</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onResetCreated}
                style={{ width: '100%' }}
              >
                <Trash2 size={14} />
                <span>作成済みチェックをすべてリセット</span>
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
