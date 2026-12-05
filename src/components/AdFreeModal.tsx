import { ArrowUpRight, CheckCircle2, RefreshCw, Trash2, X } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import {
  type ApplyUidResult,
  type HisatorLicenseStatus,
} from '../utils/hisatorLicense'

interface AdFreeModalProps {
  isOpen: boolean
  status: HisatorLicenseStatus
  onClose: () => void
  onApplyUid: (uid: string) => Promise<ApplyUidResult>
  onClearUid: () => void
  onReverify: () => Promise<HisatorLicenseStatus>
}

function formatDateTime(ms: number | null): string {
  if (!ms) return ''
  try {
    return new Intl.DateTimeFormat('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms))
  } catch {
    return new Date(ms).toLocaleString()
  }
}

const ERROR_MESSAGES: Record<
  Exclude<ApplyUidResult, { ok: true }>['reason'],
  string
> = {
  empty: '利用者 ID (UID) を入力してください。',
  format: 'UID の形式が正しくありません（英数字と . _ - のみ使用できます）。',
  'not-pro': 'この UID は HisatorNotebook のログイン済みアカウントとして確認できませんでした。',
  'rate-limit': '短時間に確認が集中しました。少し時間を置いて再度お試しください。',
  network: '確認サーバーに接続できませんでした。ネットワーク接続をご確認のうえ再試行してください。',
  storage: 'ブラウザの保存領域に書き込めませんでした。プライベートモード等の設定をご確認ください。',
}

export function AdFreeModal({
  isOpen,
  status,
  onClose,
  onApplyUid,
  onClearUid,
  onReverify,
}: AdFreeModalProps) {
  const [uidInput, setUidInput] = useState(status.uid ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [reverifying, setReverifying] = useState(false)
  const [errorText, setErrorText] = useState<string | null>(null)
  const [successText, setSuccessText] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setErrorText(null)
    setSuccessText(null)
    setSubmitting(true)
    try {
      const result = await onApplyUid(uidInput)
      if (!result.ok) {
        setErrorText(ERROR_MESSAGES[result.reason])
      } else {
        setSuccessText(
          `HisatorNotebook (${result.status.plan.toUpperCase()}) を確認しました。広告は非表示になります。`,
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleReverify = async () => {
    setErrorText(null)
    setSuccessText(null)
    setReverifying(true)
    try {
      const next = await onReverify()
      if (next.isAdFree) {
        setSuccessText('利用者 ID を再確認しました。広告非表示が有効です。')
      } else {
        setErrorText('有効なログイン状態を確認できませんでした。UID をご確認ください。')
      }
    } finally {
      setReverifying(false)
    }
  }

  return (
    <div
      className="overlay-backdrop"
      id="dialog-adfree"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-adfree-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-panel adfree-modal-panel">
        <div className="modal-header">
          <div>
            <h2 className="modal-title" id="dialog-adfree-title">
              広告非表示（HisatorNotebook）
            </h2>
            <p className="adfree-subtitle">
              同じブラウザで他の Darksan 製アプリにも自動で引き継がれます
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={onClose}
            aria-label="閉じる"
          >
            <X size={17} />
          </button>
        </div>

        <div className={`adfree-status-card ${status.isAdFree ? 'is-active' : ''}`}>
          <div className="adfree-status-head">
            <span className="adfree-status-badge">
              {status.isAdFree ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>HisatorNotebook {status.plan.toUpperCase()} で広告非表示中</span>
                </>
              ) : (
                <span>広告あり</span>
              )}
            </span>

            {status.uid && (
              <div className="adfree-status-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleReverify}
                  disabled={reverifying}
                >
                  <RefreshCw size={13} />
                  <span>{reverifying ? '確認中...' : '再確認'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm adfree-clear-btn"
                  onClick={() => {
                    onClearUid()
                    setUidInput('')
                    setErrorText(null)
                    setSuccessText(null)
                  }}
                >
                  <Trash2 size={13} />
                  <span>登録を解除</span>
                </button>
              </div>
            )}
          </div>

          {status.isAdFree && status.verifiedAt && (
            <p className="adfree-meta">
              最終確認: {formatDateTime(status.verifiedAt)} / UID: <code>{status.uid}</code>
            </p>
          )}
          {!status.isAdFree && status.reason === 'lapsed' && (
            <p className="adfree-meta">
              登録済みの UID は現在広告非表示の対象外となっています。
            </p>
          )}
          {!status.isAdFree && status.reason === 'unverified' && (
            <p className="adfree-meta">
              前回の確認から期間が経過しました。「再確認」を押してください。
            </p>
          )}
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="field-label" htmlFor="hisator-uid-input">
              HisatorNotebook の利用者 ID (UID)
            </label>
            <input
              id="hisator-uid-input"
              type="text"
              className="field-input"
              placeholder="例: abc123XYZ..."
              autoComplete="off"
              spellCheck={false}
              value={uidInput}
              onChange={(event) => setUidInput(event.target.value)}
            />
            <p className="adfree-helper">
              HisatorNotebook アプリ内の設定画面から確認できる UID を入力してください（Free / Pro /
              Max いずれのログイン済みアカウントでも広告非表示になります）。
            </p>
          </div>

          {errorText && (
            <div className="field-error" role="alert">
              {errorText}
            </div>
          )}
          {successText && (
            <div className="adfree-success-msg" role="status">
              {successText}
            </div>
          )}

          <div className="modal-actions">
            <a
              className="btn btn-secondary"
              href="https://hisator-notebook.com/"
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              <span>HisatorNotebook 公式サイト</span>
              <ArrowUpRight size={14} />
            </a>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? '確認中...' : 'UID を登録して確認'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
