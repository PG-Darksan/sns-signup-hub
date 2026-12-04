import type { SnsPlatform } from '../types/sns'
import { getContrastInk } from '../utils/url'

interface PlatformMarkProps {
  platform: SnsPlatform
  size?: 'sm' | 'md' | 'lg'
}

function renderCustomGlyph(id: string) {
  switch (id) {
    case 'x':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.8 8.001a2.75 2.75 0 0 0-1.936-1.947C18.155 5.6 12 5.6 12 5.6s-6.155 0-7.864.454A2.75 2.75 0 0 0 2.2 8.001C1.75 9.72 1.75 12 1.75 12s0 2.28.45 3.999a2.75 2.75 0 0 0 1.936 1.947C5.845 18.4 12 18.4 12 18.4s6.155 0 7.864-.454a2.75 2.75 0 0 0 1.936-1.947c.45-1.719.45-3.999.45-3.999s0-2.28-.45-3.999ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'tiktok':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2-2.74V9.4a6.33 6.33 0 1 0 5.45 6.27V8.76a8.16 8.16 0 0 0 4.77 1.52V6.86a4.85 4.85 0 0 1-1-.17Z" />
        </svg>
      )
    case 'bluesky':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z" />
        </svg>
      )
    case 'threads':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12a7 7 0 1 0-3.2 5.9" />
          <path d="M15.5 11.5c0-2.5-1.5-4-3.7-4-2 0-3.3 1.2-3.3 3 0 1.9 1.4 3 3.5 3 2.4 0 4.5-1.4 4.5-4.3 0-3.4-2.5-5.7-6.3-5.7" />
        </svg>
      )
    case 'discord':
      return (
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.27 5.33A18.9 18.9 0 0 0 14.6 3.9a12.6 12.6 0 0 0-.59 1.22 17.5 17.5 0 0 0-4.02 0 12.5 12.5 0 0 0-.6-1.22 18.9 18.9 0 0 0-4.66 1.44C1.79 9.73 1 14 1.4 18.21a19.1 19.1 0 0 0 5.73 2.89c.46-.63.87-1.3 1.22-2-.67-.25-1.31-.56-1.91-.92.16-.12.32-.24.47-.37 3.68 1.71 7.68 1.71 11.32 0 .16.13.31.25.47.37-.6.36-1.24.67-1.91.92.35.7.76 1.37 1.22 2a19 19 0 0 0 5.73-2.89c.48-4.88-.82-9.11-3.47-12.88ZM8.68 15.6c-1.1 0-2-.99-2-2.21s.88-2.21 2-2.21 2.02 1 2 2.21c0 1.22-.89 2.21-2 2.21Zm6.64 0c-1.1 0-2-.99-2-2.21s.88-2.21 2-2.21 2.02 1 2 2.21c0 1.22-.88 2.21-2 2.21Z" />
        </svg>
      )
    case 'github':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2A10 10 0 0 0 8.84 21.5c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.71.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      )
    case 'reddit':
      return (
        <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.8 11.4a1.3 1.3 0 0 1-.5 1 4.2 4.2 0 0 1 .1.8c0 2.5-2.9 4.5-6.5 4.5s-6.5-2-6.5-4.5a4.2 4.2 0 0 1 .1-.8 1.4 1.4 0 1 1 1.5-2.3 7.6 7.6 0 0 1 4.5-1.4l.9-4.1a.4.4 0 0 1 .5-.3l2.9.6a1 1 0 1 1-.2.8l-2.4-.5-.7 3.5a7.5 7.5 0 0 1 4.4 1.4 1.4 1.4 0 0 1 2 1.3Zm-8.2-.2a1 1 0 1 0 1 1 1 1 0 0 0-1-1Zm4.8 0a1 1 0 1 0 1 1 1 1 0 0 0-1-1Zm-4.9 3.6c.7.7 1.9.8 2.5.8s1.8-.1 2.5-.8a.4.4 0 0 0-.5-.5 3.6 3.6 0 0 1-4 0 .4.4 0 0 0-.5.5Z" />
        </svg>
      )
    case 'twitch':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.3 3 3 6.3v13.2h4.6V22l2.6-2.5h3.8l6.9-6.9V3H4.3Zm14.9 8.8-3 3h-4.7l-2.6 2.5v-2.5H5.6V4.7h13.6v7.1ZM15 7.4h-1.7v4.7H15V7.4Zm-4.6 0H8.7v4.7h1.7V7.4Z" />
        </svg>
      )
    case 'telegram':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.7 4.4 3.5 11.1c-.8.3-.8 1.4 0 1.7l4.3 1.4 1.7 5.2c.2.7 1.1.9 1.6.4l2.4-2.3 4.5 3.3c.7.5 1.7.1 1.9-.7l2.6-14c.2-.9-.7-1.6-1.8-1.7ZM9.7 14.2l7.7-5.6-6 6.8-.3 2.5-1.4-3.7Z" />
        </svg>
      )
    case 'spotify':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5.5 9.2c4.4-1.3 9.7-.9 13.4 1.2" />
          <path d="M6.7 13c3.6-1 7.9-.7 10.9 1" />
          <path d="M7.9 16.6c2.8-.7 6.1-.5 8.5.8" />
        </svg>
      )
    case 'line':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3C6.5 3 2 6.7 2 11.2c0 4 3.6 7.4 8.4 8 .3.1.8.2.9.5.1.3.1.8 0 1.1l-.2 1.1c-.1.4.2.7.6.5 3.1-1.4 6.8-4.2 8.7-7.1C21.4 14 22 12.6 22 11.2 22 6.7 17.5 3 12 3Z" />
        </svg>
      )
    case 'facebook':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
        </svg>
      )
    default:
      return null
  }
}

export function PlatformMark({ platform, size = 'md' }: PlatformMarkProps) {
  const sizeClass =
    size === 'sm' ? 'platform-mark-sm' : size === 'lg' ? 'platform-mark-lg' : ''
  const glyph = renderCustomGlyph(platform.id)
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
      {glyph ?? platform.shortName}
    </div>
  )
}
