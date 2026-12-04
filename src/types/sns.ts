export type CategoryId =
  | 'major'
  | 'visual'
  | 'video'
  | 'messaging'
  | 'forum'
  | 'tech'
  | 'gaming'
  | 'audio'

export type SignupType = 'web' | 'app' | 'federated'

export type RegionScope = 'global' | 'japan' | 'asia'

export type SortOption = 'popular' | 'name' | 'category'

export type StatusFilter = 'all' | 'todo' | 'created' | 'queued'

export type ViewMode = 'grid' | 'list'

export interface SnsPlatform {
  id: string
  name: string
  shortName: string
  aliases: string[]
  category: CategoryId
  signupUrl: string
  officialUrl: string
  description: string
  signupNote: string
  requirements: string[]
  signupType: SignupType
  region: RegionScope
  brandColor: string
  popularity: number
  isCustom?: boolean
}

export interface CategoryMeta {
  id: CategoryId
  label: string
  shortLabel: string
  description: string
}

export interface StarterPack {
  id: string
  name: string
  description: string
  platformIds: string[]
}
