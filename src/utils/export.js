import { stockDisplay, variantStatus, statusLabel } from './stock'
import { platformLabel } from './platforms'

export function downloadStockCsv(products) {
  const rows = ['Produk,SKU,Variasi,Stok,Min,Status,Platform,Harga,Penjualan']

  products.forEach((product) => {
    product.variants.forEach((variant) => {
      rows.push([
        product.name,
        product.sku,
        variant.name,
        stockDisplay(variant),
        variant.min,
        statusLabel(variantStatus(variant)),
        product.platform.map(platformLabel).join(', '),
        product.harga,
        product.penjualan,
      ].map(csvCell).join(','))
    })
  })

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `stok-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}
