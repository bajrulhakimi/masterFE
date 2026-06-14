import MetricCard from './MetricCard'
import { emptyCount, productStatus, productStatusText, warningCount } from '../utils/stock'
import { PLATFORMS } from '../utils/platforms'

function Dashboard({ products, apis, history, metrics, alerts, problemProducts, onNavigate }) {
  const platforms = PLATFORMS.filter((platform) => products.some((product) => product.platform.includes(platform.key)) || apis.some((api) => api.platform === platform.key))

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard icon="PR" tone="blue" value={metrics.products} label="Total Produk" sub={`${metrics.sku} SKU / variasi`} pill="Total" />
        <MetricCard icon="!" tone="amber" value={metrics.low} label="SKU Stok Menipis" sub="di bawah batas min" pill="Perlu Perhatian" />
        <MetricCard icon="0" tone="red" value={metrics.empty} label="SKU Habis" sub="restock segera" pill="Urgent" />
        <MetricCard icon="OK" tone="green" value={metrics.ok} label="SKU Stok Aman" sub="tidak perlu tindakan" pill="Aman" />
      </div>

      <div className="dash-grid">
        <div>
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Produk Perlu Perhatian</div>
                <div className="card-sub">Stok habis atau menipis</div>
              </div>
              <button className="btn btn-sm" type="button" onClick={() => onNavigate('produk')}>Lihat Semua</button>
            </div>
            {problemProducts.length === 0 ? (
              <div className="empty-state">Semua stok aman.</div>
            ) : (
              problemProducts.slice(0, 5).map((product) => (
                <button className="hist-item row-button" type="button" key={product.id} onClick={() => onNavigate('produk')}>
                  <div className="prod-thumb compact-thumb">{product.emoji}</div>
                  <div className="fill">
                    <div className="hist-name">{product.name}</div>
                    <div className="hist-detail">{emptyCount(product)} SKU habis - {warningCount(product)} menipis dari {product.variants.length} variasi</div>
                  </div>
                  <span className={`pill pill-${productStatus(product) === 'danger' ? 'danger' : 'warn'}`}>{productStatusText(product)}</span>
                </button>
              ))
            )}
          </section>

          <section className="card">
            <div className="card-header"><div className="card-title">Ringkasan Platform</div></div>
            <div className="platform-grid">
              {platforms.map((platform) => {
                const platformProducts = products.filter((product) => product.platform.includes(platform.key))
                const variants = platformProducts.flatMap((product) => product.variants)
                const empty = variants.filter((variant) => variant.stok === 0).length
                const warn = variants.filter((variant) => variant.stok > 0 && variant.stok < variant.min).length
                return (
                  <div className="platform-card" key={platform.key}>
                    <div className="platform-title">{platform.label}</div>
                    <div className="platform-sub">{platformProducts.length} produk - {variants.length} SKU</div>
                    <div className="pill-row">
                      <span className="pill pill-ok">{variants.length - empty - warn} aman</span>
                      <span className="pill pill-warn">{warn} menipis</span>
                      <span className="pill pill-danger">{empty} habis</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        <div>
          <section className="card">
            <div className="card-header"><div className="card-title">Notifikasi</div><span className="pill pill-danger">{alerts.length}</span></div>
            <div className="notif-stack">
              {alerts.length === 0 ? <div className="empty-state small">Tidak ada notifikasi.</div> : alerts.slice(0, 5).map((alert) => (
                <div className={`notif-item notif-${alert.status}`} key={`${alert.product.id}-${alert.variant.name}`}>
                  <div className="notif-icon">{alert.status === 'danger' ? '0' : '!'}</div>
                  <div>
                    <div className="notif-title">{alert.variant.name}</div>
                    <div className="notif-body">{alert.product.name}</div>
                    <div className="notif-body">{alert.status === 'danger' ? 'Stok habis' : `Tersisa ${alert.variant.stok} (min: ${alert.variant.min})`}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-header"><div className="card-title">Histori Terbaru</div></div>
            {history.length === 0 ? <div className="empty-state">Belum ada histori</div> : history.slice(0, 5).map((item) => (
              <div className="hist-item" key={item.id ?? `${item.name}-${item.time}`}>
                <div className={`hist-icon hist-${item.dir}`}>{item.dir === 'up' ? '+' : '-'}</div>
                <div className="fill">
                  <div className="hist-name">{item.name}</div>
                  <div className="hist-detail">{item.detail}</div>
                </div>
                <div className="hist-time">{item.date} {item.time}</div>
              </div>
            ))}
          </section>
        </div>
      </div>

      <div className="api-summary">Toko terhubung: {apis.filter((api) => api.connected).length} dari {apis.length}</div>
    </div>
  )
}

export default Dashboard
