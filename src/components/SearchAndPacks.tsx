import { BookmarkPlus, Search, X } from 'lucide-react'
import type { RefObject } from 'react'
import type { StarterPack } from '../types/sns'

interface SearchAndPacksProps {
  totalCount: number
  searchQuery: string
  onSearchChange: (value: string) => void
  searchInputRef: RefObject<HTMLInputElement | null>
  packs: StarterPack[]
  activePackId: string | null
  onSelectPack: (packId: string | null) => void
  onQueuePack: (platformIds: string[], packName: string) => void
}

export function SearchAndPacks({
  totalCount,
  searchQuery,
  onSearchChange,
  searchInputRef,
  packs,
  activePackId,
  onSelectPack,
  onQueuePack,
}: SearchAndPacksProps) {
  const activePack = packs.find((pack) => pack.id === activePackId) ?? null

  return (
    <section className="hero-section" aria-label="SNS検索とスターターパック">
      <div className="container">
        <div className="hero-layout">
          <h1 className="hero-heading">
            あらゆるSNSのアカウント作成ページへ、迷わず一発アクセス。
          </h1>
          <p className="hero-lead">
            国内外 <span className="hero-stats-inline">{totalCount}</span> 以上のSNS・配信・チャット・開発・趣味プラットフォームの公式登録ページを収録。作成済みの進捗チェックや「あとで作る」まとめ起動にも対応しています。
          </p>

          <div className="search-box-wrap">
            <Search size={19} className="search-icon" aria-hidden="true" />
            <label htmlFor="sns-search-input" className="sr-only">
              SNS名やキーワードで検索
            </label>
            <input
              ref={searchInputRef}
              id="sns-search-input"
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="SNS名・別名・用途で検索（例: Twitter、インスタ、ぶるすか、配信、分散型）"
              autoComplete="off"
              spellCheck={false}
            />
            <div className="search-right-controls">
              {searchQuery ? (
                <button
                  type="button"
                  id="search-clear-btn"
                  className="search-clear-btn"
                  onClick={() => {
                    onSearchChange('')
                    searchInputRef.current?.focus()
                  }}
                  aria-label="検索語をクリア"
                >
                  <X size={15} />
                </button>
              ) : (
                <kbd className="kbd-hint" aria-hidden="true">
                  /
                </kbd>
              )}
            </div>
          </div>

          <div className="packs-bar">
            <span className="packs-label">目的別スターターパック</span>
            <div className="packs-list" role="group" aria-label="目的別スターターパック">
              {packs.map((pack) => {
                const isActive = pack.id === activePackId
                return (
                  <button
                    key={pack.id}
                    type="button"
                    id={`pack-${pack.id}`}
                    className={`pack-pill ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectPack(isActive ? null : pack.id)}
                    aria-pressed={isActive}
                  >
                    <span>{pack.name}</span>
                    <span className="pack-pill-count">{pack.platformIds.length}</span>
                  </button>
                )
              })}
            </div>

            {activePack && (
              <div className="active-pack-banner">
                <div className="active-pack-info">
                  <strong>{activePack.name} を表示中</strong>
                  <span>{activePack.description}</span>
                </div>
                <div className="active-pack-actions">
                  <button
                    type="button"
                    id="queue-active-pack-btn"
                    className="btn btn-primary"
                    onClick={() => onQueuePack(activePack.platformIds, activePack.name)}
                  >
                    <BookmarkPlus size={15} />
                    <span>このパックを「あとで作る」へ一括追加</span>
                  </button>
                  <button
                    type="button"
                    id="clear-active-pack-btn"
                    className="btn btn-secondary"
                    onClick={() => onSelectPack(null)}
                  >
                    解除
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
