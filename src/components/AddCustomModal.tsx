import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CATEGORIES, REGION_LABELS, SIGNUP_TYPE_LABELS } from '../data/snsCatalog'
import type { CategoryId, RegionScope, SignupType, SnsPlatform } from '../types/sns'
import { normalizeSafeUrl } from '../utils/url'

interface AddCustomModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (platform: SnsPlatform) => void
}

const COLOR_PRESETS = [
  '#1752C4',
  '#111111',
  '#0F766E',
  '#C2410C',
  '#BE123C',
  '#15803D',
  '#0369A1',
  '#A16207',
]

export function AddCustomModal({ isOpen, onClose, onAdd }: AddCustomModalProps) {
  const [name, setName] = useState('')
  const [signupUrl, setSignupUrl] = useState('')
  const [category, setCategory] = useState<CategoryId>('major')
  const [signupType, setSignupType] = useState<SignupType>('web')
  const [region, setRegion] = useState<RegionScope>('global')
  const [description, setDescription] = useState('')
  const [brandColor, setBrandColor] = useState(COLOR_PRESETS[0])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('サービス名を入力してください。')
      return
    }
    const safeUrl = normalizeSafeUrl(signupUrl)
    if (!safeUrl) {
      setError('有効なURL（https://...）を入力してください。')
      return
    }

    const shortName = trimmedName
      .replace(/[^A-Za-z0-9ぁ-んァ-ヶ一-龠]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'SN'

    const newPlatform: SnsPlatform = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      shortName,
      aliases: [trimmedName.toLowerCase()],
      category,
      signupUrl: safeUrl,
      officialUrl: safeUrl,
      description: description.trim() || 'ユーザーがカスタム追加したSNS・コミュニティサービスです。',
      signupNote: 'カスタム追加された登録ページです。リンクから公式サイトへ移動して登録してください。',
      requirements: ['公式サイトの案内に従って登録'],
      signupType,
      region,
      brandColor,
      popularity: 101,
      isCustom: true,
    }

    onAdd(newPlatform)
    setName('')
    setSignupUrl('')
    setDescription('')
    setError('')
    onClose()
  }

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-custom-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="add-custom-title" className="modal-title">
              カスタムSNSを追加
            </h2>
            <p className="queue-note" style={{ marginTop: 4 }}>
              カタログに載っていないニッチSNSや社内コミュニティを自分のブラウザに追加できます。
            </p>
          </div>
          <button type="button" className="icon-action-btn" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="custom-sns-name" className="field-label">
              サービス名 *
            </label>
            <input
              id="custom-sns-name"
              type="text"
              className="field-input"
              placeholder="例: Taittsuu (タイッツー)"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="custom-sns-url" className="field-label">
              アカウント作成ページURL *
            </label>
            <input
              id="custom-sns-url"
              type="url"
              className="field-input"
              placeholder="https://example.com/signup"
              value={signupUrl}
              onChange={(e) => {
                setSignupUrl(e.target.value)
                setError('')
              }}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="custom-sns-category" className="field-label">
                カテゴリ
              </label>
              <select
                id="custom-sns-category"
                className="field-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="custom-sns-type" className="field-label">
                登録方式
              </label>
              <select
                id="custom-sns-type"
                className="field-select"
                value={signupType}
                onChange={(e) => setSignupType(e.target.value as SignupType)}
              >
                <option value="web">{SIGNUP_TYPE_LABELS.web}</option>
                <option value="app">{SIGNUP_TYPE_LABELS.app}</option>
                <option value="federated">{SIGNUP_TYPE_LABELS.federated}</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="custom-sns-region" className="field-label">
                エリア
              </label>
              <select
                id="custom-sns-region"
                className="field-select"
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionScope)}
              >
                <option value="japan">{REGION_LABELS.japan}</option>
                <option value="global">{REGION_LABELS.global}</option>
                <option value="asia">{REGION_LABELS.asia}</option>
              </select>
            </div>

            <div className="form-field">
              <span className="field-label">アイコンカラー</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingTop: 6 }}>
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setBrandColor(color)}
                    aria-label={`カラー ${color}`}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      border:
                        brandColor === color
                          ? '2px solid var(--ink-primary)'
                          : '1px solid var(--border-subtle)',
                      backgroundColor: color,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="custom-sns-desc" className="field-label">
              ひとこと説明（任意）
            </label>
            <textarea
              id="custom-sns-desc"
              className="field-textarea"
              rows={2}
              placeholder="どんなSNSかメモしておけます"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && <div className="field-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" id="submit-custom-sns-btn" className="btn btn-primary">
              <Plus size={15} />
              <span>カタログに追加</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
