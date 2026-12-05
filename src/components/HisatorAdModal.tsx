import { ArrowUpRight, ShieldCheck, X } from 'lucide-react'
import { useEffect } from 'react'

interface HisatorAdModalProps {
  isOpen: boolean
  onClose: () => void
  onOpenAdFree: () => void
}

export function HisatorAdModal({ isOpen, onClose, onOpenAdFree }: HisatorAdModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="overlay-backdrop"
      id="dialog-ad-popup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-ad-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-panel hisator-ad-modal">
        <div className="hisator-ad-hero">
          <div className="hisator-ad-hero-top">
            <span className="hisator-ad-schedule-tag">広告 · 30分に1回表示</span>
            <button
              type="button"
              className="hisator-ad-close"
              onClick={onClose}
              aria-label="広告を閉じる"
            >
              <X size={17} />
            </button>
          </div>

          <div className="hisator-ad-hero-brand">
            <img
              className="hisator-ad-hero-logo"
              src="./hisator-logo.webp"
              width={62}
              height={62}
              alt="HisatorNotebook"
              decoding="async"
            />
            <div>
              <span className="hisator-ad-eyebrow">SPONSORED</span>
              <p className="hisator-ad-name">HisatorNotebook</p>
            </div>
          </div>

          <h2 className="hisator-ad-title" id="dialog-ad-title">
            知識を整理するオールインワンAIワークスペース
          </h2>
        </div>

        <div className="hisator-ad-body">
          <p className="hisator-ad-desc">
            <strong>HisatorNotebook</strong>{' '}
            は、マインドマップ・ノート・PDF/文書編集・動画メモ・AI連携を一つにまとめた学習・仕事向けワークスペースです（Windows / Android 対応）。
          </p>

          <ul className="hisator-ad-features">
            <li>マインドマップ</li>
            <li>ノート・PDF編集</li>
            <li>動画メモ</li>
            <li>AI連携</li>
          </ul>

          <div className="hisator-ad-actions">
            <a
              className="btn hisator-cta-btn"
              id="ad-popup-visit-link"
              href="https://hisator-notebook.com/"
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              <span>HisatorNotebook を詳しく見る</span>
              <ArrowUpRight size={15} />
            </a>
            <button
              type="button"
              className="btn btn-secondary"
              id="ad-popup-license-btn"
              onClick={onOpenAdFree}
            >
              <ShieldCheck size={15} />
              <span>HisatorNotebook のログインで広告を非表示</span>
            </button>
          </div>

          <p className="hisator-ad-note">
            HisatorNotebook に <strong>ログイン</strong> している方は（Free プランでも可）、利用者 ID
            (UID) を登録するとヘッダーの広告ボタン・バナー・画面中央の広告が非表示になります。
          </p>

          <div className="hisator-ad-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="ad-popup-dismiss-btn"
              onClick={onClose}
            >
              閉じる（次は30分後）
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
