import { useState } from 'react'
import { PLATFORMS, platformLabel } from '../utils/platforms'

function StoreEditModal({ store, onClose, onSave }) {
  const isNew = !store
  const [form, setForm] = useState({
    platform: store?.platform ?? 'shopee',
    name: store?.name ?? '',
    detail: store?.detail ?? '',
    shop_id: store?.shop_id ?? '',
    app_key: store?.app_key ?? '',
    app_secret: '',
    access_token: '',
    shop_cipher: store?.shop_cipher ?? '',
    auth_code: '',
    connected: !!store?.connected,
  })

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  return (
    <div className="modal-overlay open" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal modal-small" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">Pengaturan Toko</div>
          <div className="modal-sub">{isNew ? 'Tambah koneksi toko online' : `${platformLabel(store.platform)} - ${store.name}`}</div>
        </div>
        <div className="modal-body">
          {isNew && (
            <div className="form-group">
              <label className="form-label" htmlFor="store-platform">Platform</label>
              <select id="store-platform" className="form-input" value={form.platform} onChange={(event) => update('platform', event.target.value)}>
                {PLATFORMS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="store-name">Nama Toko</label>
            <input id="store-name" className="form-input" value={form.name} onChange={(event) => update('name', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-detail">Catatan / Kategori</label>
            <input id="store-detail" className="form-input" value={form.detail} onChange={(event) => update('detail', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-shop">Shop ID</label>
            <input id="store-shop" className="form-input" value={form.shop_id} placeholder="ID toko dari marketplace" onChange={(event) => update('shop_id', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-key">App Key</label>
            <input id="store-key" className="form-input" value={form.app_key} onChange={(event) => update('app_key', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-secret">App Secret</label>
            <input id="store-secret" className="form-input" value={form.app_secret} placeholder={store?.has_app_secret ? 'Sudah tersimpan, isi untuk mengganti' : ''} onChange={(event) => update('app_secret', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-token">Access Token</label>
            <textarea id="store-token" rows="3" value={form.access_token} placeholder={store?.has_access_token ? 'Sudah tersimpan, isi untuk mengganti' : ''} onChange={(event) => update('access_token', event.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="store-cipher">Shop Cipher</label>
            <input id="store-cipher" className="form-input" value={form.shop_cipher} placeholder="Akan terisi setelah authorize" onChange={(event) => update('shop_cipher', event.target.value)} />
          </div>
          {!isNew && form.platform === 'tiktok' && (
            <div className="form-group">
              <label className="form-label" htmlFor="store-code">Authorization Code TikTok</label>
              <input id="store-code" className="form-input" value={form.auth_code} placeholder="Tempel code dari URL redirect TikTok jika callback belum otomatis" onChange={(event) => update('auth_code', event.target.value)} />
            </div>
          )}
          <label className="store-toggle">
            <input type="checkbox" checked={form.connected} onChange={(event) => update('connected', event.target.checked)} />
            Aktifkan toko ini untuk sinkronisasi
          </label>
        </div>
        <div className="modal-footer">
          <button className="btn" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="button" onClick={() => onSave(store?.id, form)}>{isNew ? 'Tambah Toko' : 'Simpan Koneksi'}</button>
        </div>
      </div>
    </div>
  )
}

export default StoreEditModal
