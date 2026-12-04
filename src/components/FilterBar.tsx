import { LayoutGrid, List, RotateCcw } from 'lucide-react'
import { CATEGORIES, REGION_LABELS, SIGNUP_TYPE_LABELS } from '../data/snsCatalog'
import type {
  CategoryId,
  RegionScope,
  SignupType,
  SortOption,
  StatusFilter,
  ViewMode,
} from '../types/sns'

interface FilterBarProps {
  selectedCategory: CategoryId | 'all'
  onSelectCategory: (cat: CategoryId | 'all') => void
  categoryCounts: Record<string, number>
  totalAllCount: number
  signupType: SignupType | 'all'
  onSignupTypeChange: (value: SignupType | 'all') => void
  region: RegionScope | 'all'
  onRegionChange: (value: RegionScope | 'all') => void
  statusFilter: StatusFilter
  onStatusFilterChange: (value: StatusFilter) => void
  sortBy: SortOption
  onSortByChange: (value: SortOption) => void
  viewMode: ViewMode
  onViewModeChange: (value: ViewMode) => void
  visibleCount: number
  hasActiveFilters: boolean
  onResetFilters: () => void
}

export function FilterBar({
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  totalAllCount,
  signupType,
  onSignupTypeChange,
  region,
  onRegionChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  visibleCount,
  hasActiveFilters,
  onResetFilters,
}: FilterBarProps) {
  return (
    <section className="filter-section" aria-label="カテゴリと絞り込み">
      <div className="container">
        <div className="category-rail" role="tablist" aria-label="SNSカテゴリ">
          <button
            type="button"
            role="tab"
            id="cat-tab-all"
            aria-selected={selectedCategory === 'all'}
            className={`category-tab ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => onSelectCategory('all')}
          >
            <span>すべて</span>
            <span className="category-tab-count">{totalAllCount}</span>
          </button>

          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`cat-tab-${category.id}`}
                aria-selected={isSelected}
                className={`category-tab ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectCategory(category.id)}
              >
                <span>{category.shortLabel}</span>
                <span className="category-tab-count">{categoryCounts[category.id] ?? 0}</span>
              </button>
            )
          })}
        </div>

        <div className="controls-row">
          <div className="filters-group">
            <label className="select-wrap" htmlFor="filter-signup-type">
              <span>登録方式</span>
              <select
                id="filter-signup-type"
                className="select-control"
                value={signupType}
                onChange={(e) => onSignupTypeChange(e.target.value as SignupType | 'all')}
              >
                <option value="all">すべて</option>
                <option value="web">{SIGNUP_TYPE_LABELS.web}</option>
                <option value="app">{SIGNUP_TYPE_LABELS.app}</option>
                <option value="federated">{SIGNUP_TYPE_LABELS.federated}</option>
              </select>
            </label>

            <label className="select-wrap" htmlFor="filter-region">
              <span>エリア</span>
              <select
                id="filter-region"
                className="select-control"
                value={region}
                onChange={(e) => onRegionChange(e.target.value as RegionScope | 'all')}
              >
                <option value="all">すべて</option>
                <option value="japan">{REGION_LABELS.japan}</option>
                <option value="global">{REGION_LABELS.global}</option>
                <option value="asia">{REGION_LABELS.asia}</option>
              </select>
            </label>

            <label className="select-wrap" htmlFor="filter-status">
              <span>状態</span>
              <select
                id="filter-status"
                className="select-control"
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
              >
                <option value="all">すべて</option>
                <option value="todo">未作成のみ</option>
                <option value="created">作成済みのみ</option>
                <option value="queued">あとで作る</option>
              </select>
            </label>

            <label className="select-wrap" htmlFor="filter-sort">
              <span>並び順</span>
              <select
                id="filter-sort"
                className="select-control"
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as SortOption)}
              >
                <option value="popular">定番・人気順</option>
                <option value="name">名前順 (A-Z)</option>
                <option value="category">カテゴリ順</option>
              </select>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                id="reset-filters-btn"
                className="btn btn-ghost"
                onClick={onResetFilters}
              >
                <RotateCcw size={14} />
                <span>条件リセット</span>
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <span className="result-count" aria-live="polite">
              <strong>{visibleCount}</strong> 件表示
            </span>

            <div className="segmented-control" role="group" aria-label="表示モード切替">
              <button
                type="button"
                id="view-mode-grid"
                className={`segmented-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => onViewModeChange('grid')}
                aria-label="カード表示"
                aria-pressed={viewMode === 'grid'}
                title="カード表示"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                id="view-mode-list"
                className={`segmented-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => onViewModeChange('list')}
                aria-label="コンパクト一覧表示"
                aria-pressed={viewMode === 'list'}
                title="コンパクト一覧表示"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
