import { PLATFORMS, platformLabel, platformShort } from '../utils/platforms'

function ApiPage({ apis, products, syncLogs, onToggle, onEdit, onDelete, onTikTokAuth, onTikTokImport, onSync }) {
  const groups = PLATFORMS.map((platform) => ({ key: platform.key, title: `${platform.label} Connector` }))

  return (
    <div className="api-layout">
      <section className="card sync-card">
        <div className="card-header">
          <div>
            <div className="card-title">Pusat Sinkronisasi Toko</div>
            <div className="card-sub">Kelola stok dari web ini, lalu kirim perubahan ke toko yang terhubung.</div>
          </div>
          <button className="btn btn-primary" type="button" onClick={onSync}>Sinkronkan Semua</button>
          <button className="btn btn-blue" type="button" onClick={() => onEdit(null)}>Tambah Toko</button>
        </div>
        <div className="sync-stats">
          <div><strong>{products.length}</strong><span>Produk aktif</span></div>
          <div><strong>{products.flatMap((product) => product.variants).length}</strong><span>SKU / variasi</span></div>
          <div><strong>{apis.filter((api) => api.connected).length}</strong><span>Toko terhubung</span></div>
        </div>
        <div className="info-box">
          Mode lokal sudah bisa dipakai untuk master produk dan stok. Sinkronisasi asli ke marketplace membutuhkan App Key, App Secret, authorization toko, dan mapping ID produk/SKU dari masing-masing platform; sampai credential siap, sistem mencatat simulasi sync agar alur kerja tetap rapi.
        </div>
      </section>
      {groups.map((group) => (
        <section className="card" key={group.key}>
          <div className="card-header"><div className="card-title">{group.title}</div></div>
          <div className="api-list">
            {apis.filter((api) => api.platform === group.key).map((api) => (
              <div className="api-row" key={api.id}>
                <div className="api-icon">{platformShort(group.key)}</div>
                <div className="api-info">
                  <div className="api-name">{api.name}</div>
                  <div className="api-detail">{api.detail}</div>
                </div>
                <div className="api-right">
                  <span className={`status-dot ${api.connected ? 'dot-on' : 'dot-off'}`} />
                  <span className={api.connected ? 'store-on' : 'store-off'}>{api.connected ? 'Terhubung' : 'Belum'}</span>
                  <button className={`btn btn-sm ${api.connected ? '' : 'btn-blue'}`} type="button" onClick={() => onToggle(api.id)}>
                    {api.connected ? 'Putuskan' : 'Hubungkan'}
                  </button>
                  <button className="btn btn-sm" type="button" onClick={() => onEdit(api)}>Atur</button>
                  <button className="btn btn-sm btn-danger" type="button" onClick={() => onDelete(api)}>Hapus</button>
                  {api.platform === 'tiktok' && <button className="btn btn-sm btn-blue" type="button" onClick={() => onTikTokAuth(api.id)}>Authorize</button>}
                  {api.platform === 'tiktok' && <button className="btn btn-sm btn-primary" type="button" onClick={() => onTikTokImport(api.id)}>Import Produk</button>}
                </div>
                <div className="api-meta">
                  <span>Status sync: {api.sync_status ?? 'idle'}</span>
                  <span>Terakhir: {api.last_sync_at ?? '-'}</span>
                  <span>Credential: {api.shop_id && api.app_key && api.has_access_token ? 'siap' : 'belum lengkap'}</span>
                </div>
              </div>
            ))}
            {apis.filter((api) => api.platform === group.key).length === 0 && <div className="empty-state small">Belum ada toko {platformLabel(group.key)}. Klik Tambah Toko untuk memasukkan toko baru.</div>}
          </div>
        </section>
      ))}
      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Log Sinkronisasi</div>
            <div className="card-sub">Riwayat kirim stok ke toko dan status credential.</div>
          </div>
        </div>
        <div className="sync-log-list">
          {syncLogs.length === 0 ? <div className="empty-state small">Belum ada sinkronisasi.</div> : syncLogs.map((log) => (
            <div className="sync-log-row" key={log.id}>
              <span className={`pill pill-${log.status === 'ready' ? 'ok' : 'warn'}`}>{log.status}</span>
              <div className="fill">
                <div className="hist-name">{log.store_name}</div>
                <div className="hist-detail">{log.message}</div>
              </div>
              <div className="hist-time">{log.created_at}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ApiPage
