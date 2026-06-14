import { useMemo, useState } from 'react'
import { colorFor, productStatus, productStatusText, statusLabel, stockDisplay, totalStock, variantStatus } from '../utils/stock'
import { PLATFORMS, platformLabel } from '../utils/platforms'

function ProductPage({ activeTab, products, tabs, onChangeTab, onEditStock, onEditProduct, onSyncProduct, onDraftProduct, onDelete }) {
  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState('')
  const [sort, setSort] = useState('nama')
  const [openIds, setOpenIds] = useState([])

  const filteredProducts = useMemo(() => {
    let rows = [...products]
    const q = query.toLowerCase()
    if (q) rows = rows.filter((product) => product.name.toLowerCase().includes(q) || product.sku.toLowerCase().includes(q) || product.variants.some((variant) => variant.name.toLowerCase().includes(q)))
    if (platform) rows = rows.filter((product) => product.platform.includes(platform))
    if (activeTab === 'habis') rows = rows.filter((product) => product.variants.some((variant) => variant.stok === 0))
    if (activeTab === 'menipis') rows = rows.filter((product) => product.variants.some((variant) => variant.stok > 0 && variant.stok < variant.min))
    if (activeTab === 'aman') rows = rows.filter((product) => productStatus(product) === 'ok')
    if (sort === 'stok-asc') rows.sort((a, b) => totalStock(a) - totalStock(b))
    else if (sort === 'stok-desc') rows.sort((a, b) => totalStock(b) - totalStock(a))
    else rows.sort((a, b) => a.name.localeCompare(b.name))
    return rows
  }, [activeTab, platform, products, query, sort])

  const toggleOpen = (id) => setOpenIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])

  return (
    <section className="card">
      <div className="tab-bar">
        {['semua', 'habis', 'menipis', 'aman'].map((tab) => (
          <button className={`tab ${activeTab === tab ? 'active' : ''}`} type="button" key={tab} onClick={() => onChangeTab(tab)}>
            {tab[0].toUpperCase() + tab.slice(1)} <span className="tab-count">{tabs[tab]}</span>
          </button>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">?</span>
          <input type="text" placeholder="Cari nama / SKU / variasi..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
          <option value="">Semua platform</option>
          {PLATFORMS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="nama">Urut: Nama A-Z</option>
          <option value="stok-asc">Urut: Stok Terendah</option>
          <option value="stok-desc">Urut: Stok Tertinggi</option>
        </select>
      </div>
      <div className="col-header"><span></span><span></span><span>Produk</span><span>Harga</span><span>Stok</span><span>Penjualan</span><span>Status</span><span>Aksi</span></div>
      {filteredProducts.length === 0 ? <div className="empty-state">Tidak ada produk ditemukan</div> : filteredProducts.map((product) => {
        const open = openIds.includes(product.id)
        return (
          <div className="prod-group-row" key={product.id}>
            <button className="prod-main row-button" type="button" onClick={() => toggleOpen(product.id)}>
              <span className={`chevron ${open ? 'open' : ''}`}>{open ? 'v' : '>'}</span>
              <div className="prod-thumb">{product.emoji}</div>
              <div className="prod-text">
                <div className="prod-name">{product.name}</div>
                <div className="prod-meta">SKU: {product.sku} - {product.variants.length} variasi</div>
                <div className="prod-plats">{product.platform.map((item) => <span className={`plat-badge plat-${item}`} key={item}>{platformLabel(item)}</span>)}</div>
              </div>
              <div className="col-harga">{product.harga}</div>
              <div className="col-stok"><div className="stok-num">{totalStock(product)}</div><div className="stok-sku">{product.variants.length} SKU</div></div>
              <div className="col-jual">{product.penjualan}<div className="muted-mini">30 hr</div></div>
              <div><span className={`pill pill-${productStatus(product) === 'danger' ? 'danger' : productStatus(product) === 'warn' ? 'warn' : 'ok'}`}>{productStatusText(product)}</span></div>
              <div className="col-aksi">
                <button className="btn btn-sm" type="button" onClick={(event) => { event.stopPropagation(); onEditProduct(product) }}>Edit</button>
                <button className="btn btn-sm btn-primary" type="button" onClick={(event) => { event.stopPropagation(); onEditStock(product) }}>Stok</button>
                <button className="btn btn-sm" type="button" onClick={(event) => { event.stopPropagation(); onDraftProduct(product.id) }}>Draft</button>
                <button className="btn btn-sm btn-blue" type="button" onClick={(event) => { event.stopPropagation(); onSyncProduct(product.id) }}>Sync</button>
                <button className="btn btn-sm btn-danger" type="button" onClick={(event) => { event.stopPropagation(); onDelete(product) }}>Hapus</button>
              </div>
            </button>
            <div className={`variants-panel ${open ? 'open' : ''}`}>
              <div className="variant-count">{product.variants.length} Variasi Warna</div>
              <div className="var-cards-grid">
                {product.variants.map((variant) => {
                  const status = variantStatus(variant)
                  return (
                    <div className={`var-card-item status-${status === 'danger' ? 'danger' : status === 'warn' ? 'warn' : 'ok'}`} key={variant.name}>
                      <div className="var-card-foto">
                        {variant.foto ? <img src={variant.foto} alt={variant.name} /> : <div className="var-card-foto-placeholder"><div className="var-card-foto-swatch" style={{ background: colorFor(variant.name) }} /><div className="var-card-foto-label">Belum ada foto</div></div>}
                      </div>
                      <div className={`var-card-status-bar bar-${status}`} />
                      <div className="var-card-info">
                        <div className="var-card-varname" title={variant.name}>{variant.name}</div>
                        <div className="var-card-stok-num">{stockDisplay(variant)}</div>
                        <div className="var-card-stok-label">stok</div>
                        <span className={`var-card-pill pill-${status === 'info' ? 'info' : status}`}>{statusLabel(status)}</span>
                        {variant.sku && <div className="var-card-sku">SKU: {variant.sku}</div>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default ProductPage
