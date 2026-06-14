export const PLATFORMS = [
  { key: 'shopee', label: 'Shopee', short: 'SP' },
  { key: 'tiktok', label: 'TikTok Shop', short: 'TT' },
  { key: 'lazada', label: 'Lazada', short: 'LZ' },
  { key: 'tokopedia', label: 'Tokopedia', short: 'TP' },
  { key: 'manual', label: 'Web / Manual', short: 'WM' },
]

export const PLATFORM_KEYS = PLATFORMS.map((platform) => platform.key)

export function platformLabel(key) {
  return PLATFORMS.find((platform) => platform.key === key)?.label ?? key
}

export function platformShort(key) {
  return PLATFORMS.find((platform) => platform.key === key)?.short ?? key.slice(0, 2).toUpperCase()
}
