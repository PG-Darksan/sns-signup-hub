import type { SnsPlatform } from '../types/sns'
import { getContrastInk } from '../utils/url'

interface PlatformMarkProps {
  platform: SnsPlatform
  size?: 'sm' | 'md' | 'lg'
}

// 各社のロゴ (商標) は使わず、 短い略称の文字マークだけで表す
export function PlatformMark({ platform, size = 'md' }: PlatformMarkProps) {
  const sizeClass =
    size === 'sm' ? 'platform-mark-sm' : size === 'lg' ? 'platform-mark-lg' : ''
  const color = getContrastInk(platform.brandColor)
  const fontSize =
    platform.shortName.length >= 3
      ? size === 'sm'
        ? '0.68rem'
        : '0.76rem'
      : size === 'lg'
        ? '1.15rem'
        : size === 'sm'
          ? '0.8rem'
          : '0.92rem'

  return (
    <div
      className={`platform-mark ${sizeClass}`}
      style={{
        backgroundColor: platform.brandColor,
        color,
        fontSize,
      }}
      aria-hidden="true"
    >
      {platform.shortName}
    </div>
  )
}
