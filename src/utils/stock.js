export const COLOR_MAP = {
  'Dusty Pink': '#D4A5A5',
  Cream: '#F5F0E8',
  'Soft Dusty': '#C4A89A',
  'Lavender Muda': '#C8B8D8',
  Expresso: '#4A3728',
  'Abu Muda': '#B0B0B0',
  Navy: '#1A2E4A',
  Sand: '#C8B08A',
  'Dark Choco': '#3C2415',
  Olive: '#6B7A3A',
  Maroon: '#6B1A1A',
  Sage: '#8A9E7A',
  Terracotta: '#C87941',
  Putih: '#F5F5F0',
  Hitam: '#2A2A2A',
  Grey: '#9A9A9A',
  Tosca: '#4ECDC4',
  Merah: '#E74C3C',
  Kuning: '#F1C40F',
  Hijau: '#27AE60',
  Pink: '#FF69B4',
  Ungu: '#8E44AD',
  Biru: '#2E86AB',
}

export function colorFor(name = '') {
  if (COLOR_MAP[name]) return COLOR_MAP[name]
  let hash = 0
  for (const char of name) hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0
  return `#${Math.abs(hash).toString(16).padStart(6, '0').slice(0, 6)}`
}

export const stockDisplay = (variant) => (variant.stok === 999 ? '∞' : variant.stok)
export const totalStock = (product) => product.variants.reduce((sum, variant) => sum + (variant.stok === 999 ? 0 : variant.stok), 0)
export const emptyCount = (product) => product.variants.filter((variant) => variant.stok === 0).length
export const warningCount = (product) => product.variants.filter((variant) => variant.stok > 0 && variant.stok < variant.min).length

export function productStatus(product) {
  const empty = emptyCount(product)
  const warn = warningCount(product)
  if (empty === product.variants.length) return 'danger'
  if (empty > 0 || warn > 0) return 'warn'
  return 'ok'
}

export function variantStatus(variant) {
  if (variant.stok === 999) return 'info'
  if (variant.stok === 0) return 'danger'
  if (variant.stok < variant.min) return 'warn'
  return 'ok'
}

export function statusLabel(status) {
  return {
    ok: 'Aman',
    warn: 'Menipis',
    danger: 'Habis',
    info: 'Unlimited',
  }[status]
}

export function productStatusText(product) {
  const empty = emptyCount(product)
  const warn = warningCount(product)
  if (empty === product.variants.length) return 'Semua habis'
  if (empty > 0 && warn > 0) return `${empty} habis - ${warn} menipis`
  if (empty > 0) return `${empty} SKU habis`
  if (warn > 0) return `${warn} menipis`
  return 'Aman'
}

export function metricsFrom(products) {
  const variants = products.flatMap((product) => product.variants)
  const finite = variants.filter((variant) => variant.stok !== 999)

  return {
    products: products.length,
    sku: variants.length,
    low: finite.filter((variant) => variant.stok > 0 && variant.stok < variant.min).length,
    empty: finite.filter((variant) => variant.stok === 0).length,
    ok: variants.filter((variant) => variant.stok >= variant.min || variant.stok === 999).length,
  }
}

export function statusCounts(products) {
  return {
    semua: products.length,
    habis: products.filter((product) => emptyCount(product) > 0).length,
    menipis: products.filter((product) => warningCount(product) > 0).length,
    aman: products.filter((product) => productStatus(product) === 'ok').length,
  }
}

export function variantAlerts(products) {
  return products.flatMap((product) =>
    product.variants
      .filter((variant) => variant.stok !== 999 && (variant.stok === 0 || variant.stok < variant.min))
      .map((variant) => ({
        product,
        variant,
        status: variant.stok === 0 ? 'danger' : 'warn',
      })),
  )
}
