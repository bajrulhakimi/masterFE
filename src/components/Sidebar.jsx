import { platformLabel } from '../utils/platforms'

function Sidebar({ activePage, apis, alertCount, notificationCount, onNavigate }) {
  const stores = apis.map((api) => ({
    ...api,
    label: `${platformLabel(api.platform)} - ${api.name.replace(/^(Shopee|TikTok Shop|Lazada|Tokopedia)\s*/i, '')}`,
  }))

  const navItems = [
    { id: 'dashboard', icon: 'DB', label: 'Dashboard' },
    { id: 'produk', icon: 'PR', label: 'Produk & Stok', badge: alertCount },
    { id: 'draft', icon: 'DF', label: 'Draft Listing' },
    { id: 'notifikasi', icon: 'NT', label: 'Notifikasi', badge: notificationCount },
    { id: 'histori', icon: 'HS', label: 'Histori' },
    { id: 'tambah', icon: '+', label: 'Tambah Produk', group: 'Pengaturan' },
    { id: 'api', icon: 'API', label: 'Koneksi API' },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-name">StockManager</div>
        <div className="brand-sub">Manajemen Toko Online</div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-label">Menu Utama</div>
        {navItems.map((item, index) => (
          <div key={item.id}>
            {item.group && index > 0 && <div className="nav-label">{item.group}</div>}
            <button
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              type="button"
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {!!item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-footer-title">Status Toko</div>
        {stores.map((store) => (
          <div className="store-row" key={store.id}>
            <span className={`store-dot dot-${store.platform}`} />
            <span className="store-name">{store.label}</span>
            <span className={store.connected ? 'store-on' : 'store-off'}>{store.connected ? 'ON' : 'OFF'}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}

export default Sidebar
