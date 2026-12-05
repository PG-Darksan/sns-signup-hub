import { Plus, RotateCcw, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AddCustomModal } from './components/AddCustomModal'
import { AdFreeModal } from './components/AdFreeModal'
import { FilterBar } from './components/FilterBar'
import { Header } from './components/Header'
import { HisatorAdBanner } from './components/HisatorAdBanner'
import { HisatorAdModal } from './components/HisatorAdModal'
import { PlatformCard } from './components/PlatformCard'
import { PlatformDetailModal } from './components/PlatformDetailModal'
import { QueueDrawer } from './components/QueueDrawer'
import { SearchAndPacks } from './components/SearchAndPacks'
import { CATEGORIES, SNS_CATALOG, STARTER_PACKS } from './data/snsCatalog'
import type {
  CategoryId,
  RegionScope,
  SignupType,
  SnsPlatform,
  SortOption,
  StatusFilter,
  ViewMode,
} from './types/sns'
import {
  ADFREE_STORAGE_KEY,
  AD_INTERVAL_MS,
  AD_SCHEDULE_KEY,
  applyHisatorUid,
  clearHisatorUid,
  ensureNextAdAt,
  getStoredLicenseStatus,
  markAdShown,
  readNextAdAt,
  reverifyHisatorUid,
  type HisatorLicenseStatus,
} from './utils/hisatorLicense'
import { useVisitorCount } from './utils/visitorCounter'

const STORAGE_KEYS = {
  created: 'sns-signup-hub:created',
  queued: 'sns-signup-hub:queued',
  custom: 'sns-signup-hub:custom',
  theme: 'sns-signup-hub:theme',
  viewMode: 'sns-signup-hub:view-mode',
} as const

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme)
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

const CATEGORY_ORDER = new Map(CATEGORIES.map((cat, index) => [cat.id, index]))

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const [createdIds, setCreatedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.created, []),
  )
  const [queuedIds, setQueuedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.queued, []),
  )
  const [customPlatforms, setCustomPlatforms] = useState<SnsPlatform[]>(() =>
    readStorage<SnsPlatform[]>(STORAGE_KEYS.custom, []),
  )
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    readStorage<ViewMode>(STORAGE_KEYS.viewMode, 'grid'),
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [activePackId, setActivePackId] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all')
  const [signupType, setSignupType] = useState<SignupType | 'all'>('all')
  const [region, setRegion] = useState<RegionScope | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortBy, setSortBy] = useState<SortOption>('popular')

  const [detailPlatform, setDetailPlatform] = useState<SnsPlatform | null>(null)
  const [isQueueOpen, setIsQueueOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAdModalOpen, setIsAdModalOpen] = useState(false)
  const [isAdFreeModalOpen, setIsAdFreeModalOpen] = useState(false)
  const [licenseStatus, setLicenseStatus] = useState<HisatorLicenseStatus>(getStoredLicenseStatus)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const visitorCount = useVisitorCount()

  const searchInputRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<number | null>(null)
  const hasOtherOverlayOpen = Boolean(
    detailPlatform || isQueueOpen || isAddModalOpen || isAdFreeModalOpen,
  )
  const hasOtherOverlayOpenRef = useRef(hasOtherOverlayOpen)

  useEffect(() => {
    hasOtherOverlayOpenRef.current = hasOtherOverlayOpen
  }, [hasOtherOverlayOpen])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    let active = true
    void reverifyHisatorUid(false).then((next) => {
      if (active) setLicenseStatus(next)
    })

    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return
      if (event.key === ADFREE_STORAGE_KEY || event.key === null) {
        setLicenseStatus(getStoredLicenseStatus())
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setLicenseStatus(getStoredLicenseStatus())
        void reverifyHisatorUid(false).then((next) => {
          if (active) setLicenseStatus(next)
        })
      }
    }

    window.addEventListener('storage', handleStorage)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      active = false
      window.removeEventListener('storage', handleStorage)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  useEffect(() => {
    if (licenseStatus.isAdFree) {
      return
    }

    let timerId: number | null = null

    const tryOpenScheduledAd = () => {
      const fresh = getStoredLicenseStatus()
      if (fresh.isAdFree) {
        setLicenseStatus(fresh)
        return
      }
      if (document.visibilityState === 'hidden') return
      const stored = readNextAdAt()
      if (stored !== null && stored > Date.now()) {
        scheduleNext()
        return
      }
      if (hasOtherOverlayOpenRef.current) {
        timerId = window.setTimeout(tryOpenScheduledAd, 10_000)
        return
      }
      markAdShown()
      setIsAdModalOpen(true)
    }

    const scheduleNext = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId)
        timerId = null
      }
      const nextAt = ensureNextAdAt()
      const delay = nextAt - Date.now()
      if (delay <= 0) {
        tryOpenScheduledAd()
        return
      }
      timerId = window.setTimeout(() => {
        timerId = null
        tryOpenScheduledAd()
      }, Math.min(delay, AD_INTERVAL_MS))
    }

    try {
      const params = new URLSearchParams(window.location.search)
      if (params.get('previewAd') === '1') {
        timerId = window.setTimeout(() => setIsAdModalOpen(true), 150)
        return () => {
          if (timerId !== null) window.clearTimeout(timerId)
        }
      }
    } catch {
      // ignore URL parsing errors
    }

    scheduleNext()

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') scheduleNext()
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && event.key === AD_SCHEDULE_KEY) {
        scheduleNext()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('storage', handleStorage)
    return () => {
      if (timerId !== null) window.clearTimeout(timerId)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('storage', handleStorage)
    }
  }, [licenseStatus.isAdFree])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme)
    } catch {
      // Ignore storage quota errors
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.created, JSON.stringify(createdIds))
    } catch {
      // Ignore storage quota errors
    }
  }, [createdIds])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.queued, JSON.stringify(queuedIds))
    } catch {
      // Ignore storage quota errors
    }
  }, [queuedIds])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.custom, JSON.stringify(customPlatforms))
    } catch {
      // Ignore storage quota errors
    }
  }, [customPlatforms])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.viewMode, JSON.stringify(viewMode))
    } catch {
      // Ignore storage quota errors
    }
  }, [viewMode])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      searchInputRef.current?.focus()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const allPlatforms = useMemo(
    () => [...customPlatforms, ...SNS_CATALOG],
    [customPlatforms],
  )

  const createdSet = useMemo(() => new Set(createdIds), [createdIds])
  const queuedSet = useMemo(() => new Set(queuedIds), [queuedIds])

  const activePackSet = useMemo(() => {
    if (!activePackId) return null
    const pack = STARTER_PACKS.find((item) => item.id === activePackId)
    return pack ? new Set(pack.platformIds) : null
  }, [activePackId])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const platform of allPlatforms) {
      counts[platform.category] = (counts[platform.category] ?? 0) + 1
    }
    return counts
  }, [allPlatforms])

  const filteredPlatforms = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    const result = allPlatforms.filter((platform) => {
      if (activePackSet && !activePackSet.has(platform.id)) return false
      if (selectedCategory !== 'all' && platform.category !== selectedCategory) return false
      if (signupType !== 'all' && platform.signupType !== signupType) return false
      if (region !== 'all' && platform.region !== region) return false

      if (statusFilter === 'created' && !createdSet.has(platform.id)) return false
      if (statusFilter === 'todo' && createdSet.has(platform.id)) return false
      if (statusFilter === 'queued' && !queuedSet.has(platform.id)) return false

      if (tokens.length > 0) {
        const categoryMeta = CATEGORIES.find((c) => c.id === platform.category)
        const haystack = [
          platform.name,
          platform.shortName,
          ...platform.aliases,
          platform.description,
          platform.signupNote,
          platform.signupUrl,
          categoryMeta?.label ?? '',
          ...platform.requirements,
        ]
          .join(' ')
          .toLowerCase()

        for (const token of tokens) {
          if (!haystack.includes(token)) return false
        }
      }

      return true
    })

    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, 'ja')
      }
      if (sortBy === 'category') {
        const catDiff =
          (CATEGORY_ORDER.get(a.category) ?? 99) - (CATEGORY_ORDER.get(b.category) ?? 99)
        if (catDiff !== 0) return catDiff
        return b.popularity - a.popularity
      }
      return b.popularity - a.popularity || a.name.localeCompare(b.name, 'ja')
    })

    return result
  }, [
    allPlatforms,
    activePackSet,
    selectedCategory,
    signupType,
    region,
    statusFilter,
    createdSet,
    queuedSet,
    searchQuery,
    sortBy,
  ])

  const queuedPlatforms = useMemo(() => {
    const map = new Map(allPlatforms.map((item) => [item.id, item]))
    return queuedIds.map((id) => map.get(id)).filter((item): item is SnsPlatform => Boolean(item))
  }, [allPlatforms, queuedIds])

  const createdPlatforms = useMemo(() => {
    const map = new Map(allPlatforms.map((item) => [item.id, item]))
    return createdIds.map((id) => map.get(id)).filter((item): item is SnsPlatform => Boolean(item))
  }, [allPlatforms, createdIds])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activePackId !== null ||
    selectedCategory !== 'all' ||
    signupType !== 'all' ||
    region !== 'all' ||
    statusFilter !== 'all'

  const resetFilters = () => {
    setSearchQuery('')
    setActivePackId(null)
    setSelectedCategory('all')
    setSignupType('all')
    setRegion('all')
    setStatusFilter('all')
  }

  const toggleCreated = (id: string) => {
    setCreatedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const toggleQueued = (id: string) => {
    setQueuedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleQueuePack = (platformIds: string[], packName: string) => {
    setQueuedIds((prev) => {
      const next = new Set(prev)
      for (const id of platformIds) {
        if (!createdSet.has(id)) next.add(id)
      }
      return Array.from(next)
    })
    showToast(`「${packName}」の未作成SNSを「あとで作る」に追加しました`)
  }

  const handleCopyUrl = async (platform: SnsPlatform) => {
    try {
      await navigator.clipboard.writeText(platform.signupUrl)
      setCopiedId(platform.id)
      showToast(`${platform.name} の登録URLをコピーしました`)
      window.setTimeout(() => {
        setCopiedId((current) => (current === platform.id ? null : current))
      }, 1800)
    } catch {
      showToast('URLのコピーに失敗しました')
    }
  }

  const handleAddCustom = (platform: SnsPlatform) => {
    setCustomPlatforms((prev) => [platform, ...prev])
    showToast(`「${platform.name}」をカタログに追加しました`)
  }

  const handleDeleteCustom = (id: string) => {
    setCustomPlatforms((prev) => prev.filter((item) => item.id !== id))
    setCreatedIds((prev) => prev.filter((item) => item !== id))
    setQueuedIds((prev) => prev.filter((item) => item !== id))
    showToast('カスタムSNSを削除しました')
  }

  const handleBatchLaunch = (platforms: SnsPlatform[]) => {
    const batch = platforms.slice(0, 5)
    let opened = 0
    for (const platform of batch) {
      const win = window.open(platform.signupUrl, '_blank', 'noopener,noreferrer')
      if (win) opened += 1
    }
    if (opened === 0) {
      showToast('ポップアップがブロックされました。ブラウザ設定で許可してください')
    } else if (platforms.length > 5) {
      showToast(`先頭 ${opened} 件の登録ページを開きました（残り ${platforms.length - 5} 件）`)
    } else {
      showToast(`${opened} 件の登録ページを新しいタブで開きました`)
    }
  }

  const handleExportChecklist = async () => {
    const lines = [
      '# 作成済みSNSアカウント一覧',
      '',
      ...createdPlatforms.map((item) => `- [x] **${item.name}** — ${item.officialUrl}`),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      showToast('作成済みリストをMarkdown形式でコピーしました')
    } catch {
      showToast('クリップボードへのコピーに失敗しました')
    }
  }

  const handleCloseAdModal = useCallback(() => {
    setIsAdModalOpen(false)
    if (!licenseStatus.isAdFree) {
      const nextAt = readNextAdAt()
      if (nextAt === null || nextAt <= Date.now()) {
        markAdShown()
      }
    }
  }, [licenseStatus.isAdFree])

  const handleApplyUid = useCallback(
    async (uid: string) => {
      const result = await applyHisatorUid(uid)
      if (result.ok) {
        setLicenseStatus(result.status)
        setIsAdModalOpen(false)
        showToast('広告非表示を有効にしました')
      }
      return result
    },
    [showToast],
  )

  const handleClearUid = useCallback(() => {
    setLicenseStatus(clearHisatorUid())
    showToast('利用者 ID の登録を解除しました')
  }, [showToast])

  const handleReverifyUid = useCallback(async () => {
    const next = await reverifyHisatorUid(true)
    setLicenseStatus(next)
    return next
  }, [])

  return (
    <div className="app-shell">
      <Header
        createdCount={createdPlatforms.length}
        totalCount={allPlatforms.length}
        queuedCount={queuedPlatforms.length}
        theme={theme}
        isAdFree={licenseStatus.isAdFree}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenQueue={() => setIsQueueOpen(true)}
        onOpenAddCustom={() => setIsAddModalOpen(true)}
        onOpenAd={() => setIsAdModalOpen(true)}
      />

      <SearchAndPacks
        totalCount={allPlatforms.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        packs={STARTER_PACKS}
        activePackId={activePackId}
        onSelectPack={(packId) => {
          setActivePackId(packId)
          if (packId !== null) {
            setSelectedCategory('all')
          }
        }}
        onQueuePack={handleQueuePack}
      />

      <FilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat)
          setActivePackId(null)
        }}
        categoryCounts={categoryCounts}
        totalAllCount={allPlatforms.length}
        signupType={signupType}
        onSignupTypeChange={setSignupType}
        region={region}
        onRegionChange={setRegion}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        visibleCount={filteredPlatforms.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <main className="catalog-main">
        <div className="container">
          {filteredPlatforms.length === 0 ? (
            <div className="empty-state">
              <h2>条件に一致するSNSが見つかりませんでした</h2>
              <p>
                検索キーワードやフィルタ条件を緩めるか、右上の「SNSを追加」から独自の登録ページを登録できます。
              </p>
              <div className="empty-actions">
                <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                  <RotateCcw size={15} />
                  <span>フィルタをすべて解除</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setIsAddModalOpen(true)}
                >
                  <Plus size={15} />
                  <span>このSNSを自分で追加</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'platform-grid' : 'platform-list'}>
              {filteredPlatforms.map((platform) => (
                <PlatformCard
                  key={platform.id}
                  platform={platform}
                  viewMode={viewMode}
                  isCreated={createdSet.has(platform.id)}
                  isQueued={queuedSet.has(platform.id)}
                  isCopied={copiedId === platform.id}
                  onToggleCreated={toggleCreated}
                  onToggleQueued={toggleQueued}
                  onCopyUrl={handleCopyUrl}
                  onOpenDetail={setDetailPlatform}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {!licenseStatus.isAdFree && (
        <HisatorAdBanner onOpenAdFree={() => setIsAdFreeModalOpen(true)} />
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand-row">
            <div>
              <strong>SNS Signup Hub</strong> — すべてのリンクは各公式サービスの登録・案内ページへ直接遷移します。
            </div>
            {visitorCount !== null && (
              <span
                className="footer-visitors"
                id="footer-visitors"
                aria-label={`来客数 ${visitorCount.toLocaleString('ja-JP')}`}
              >
                <Users size={13} aria-hidden="true" />
                <span className="footer-visitors-label">来客数</span>
                <span className="footer-visitors-count" id="footer-visitors-count">
                  {visitorCount.toLocaleString('ja-JP')}
                </span>
              </span>
            )}
          </div>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link-btn"
              id="footer-license-btn"
              onClick={() => setIsAdFreeModalOpen(true)}
            >
              {licenseStatus.isAdFree ? '広告非表示（登録済）' : '広告非表示'}
            </button>
            <a
              href="https://hisator-notebook.com/"
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              HisatorNotebook
            </a>
            <a
              href="https://pg-darksan.github.io/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Darksan アプリ一覧
            </a>
            <a
              href="https://github.com/PG-Darksan/sns-signup-hub"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>

      <PlatformDetailModal
        platform={detailPlatform}
        isCreated={detailPlatform ? createdSet.has(detailPlatform.id) : false}
        isQueued={detailPlatform ? queuedSet.has(detailPlatform.id) : false}
        isCopied={detailPlatform ? copiedId === detailPlatform.id : false}
        onClose={() => setDetailPlatform(null)}
        onToggleCreated={toggleCreated}
        onToggleQueued={toggleQueued}
        onCopyUrl={handleCopyUrl}
        onDeleteCustom={handleDeleteCustom}
      />

      <QueueDrawer
        isOpen={isQueueOpen}
        onClose={() => setIsQueueOpen(false)}
        queuedPlatforms={queuedPlatforms}
        createdPlatforms={createdPlatforms}
        onToggleQueued={toggleQueued}
        onToggleCreated={toggleCreated}
        onClearQueue={() => {
          setQueuedIds([])
          showToast('「あとで作る」リストを空にしました')
        }}
        onResetCreated={() => {
          setCreatedIds([])
          showToast('作成済みチェックをリセットしました')
        }}
        onBatchLaunch={handleBatchLaunch}
        onExportChecklist={handleExportChecklist}
      />

      <AddCustomModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustom}
      />

      <HisatorAdModal
        isOpen={isAdModalOpen && !licenseStatus.isAdFree}
        onClose={handleCloseAdModal}
        onOpenAdFree={() => {
          setIsAdModalOpen(false)
          setIsAdFreeModalOpen(true)
        }}
      />

      {isAdFreeModalOpen && (
        <AdFreeModal
          isOpen={isAdFreeModalOpen}
          status={licenseStatus}
          onClose={() => setIsAdFreeModalOpen(false)}
          onApplyUid={handleApplyUid}
          onClearUid={handleClearUid}
          onReverify={handleReverifyUid}
        />
      )}

      {toastMessage && (
        <div className="toast-container" role="status" aria-live="polite">
          <div className="toast-pill">{toastMessage}</div>
        </div>
      )}
    </div>
  )
}
