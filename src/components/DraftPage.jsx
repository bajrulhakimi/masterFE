import { useMemo, useState } from 'react'
import { platformLabel, PLATFORMS } from '../utils/platforms'

const statusText = {
  draft: 'Draft',
  publishing: 'Publishing',
  active: 'Active',
  failed: 'Failed',
}

function DraftPage({ drafts, onPublish }) {
  const [platform, setPlatform] = useState('')
  const [status, setStatus] = useState('')

  const filtered = useMemo(() => drafts.filter((draft) => {
    if (platform && draft.platform !== platform) return false
    if (status && draft.status !== status) return false
    return true
  }), [drafts, platform, status])

  const counts = useMemo(() => drafts.reduce((acc, draft) => {
    acc[draft.status] = (acc[draft.status] ?? 0) + 1
    return acc
  }, {}), [drafts])

  return (
    <div className="draft-layout">
      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Draft Listing Seller</div>
            <div className="card-sub">Produk baru dari master lokal disiapkan sebagai draft untuk tiap toko aktif.</div>
          </div>
        </div>
        <div className="draft-stats">
          <div><strong>{drafts.length}</strong><span>Total draft</span></div>
          <div><strong>{counts.draft ?? 0}</strong><span>Belum dikirim</span></div>
          <div><strong>{counts.publishing ?? 0}</strong><span>Publishing</span></div>
          <div><strong>{counts.failed ?? 0}</strong><span>Butuh credential</span></div>
        </div>
        <div className="toolbar">
          <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="">Semua platform</option>
            {PLATFORMS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Semua status</option>
            <option value="draft">Draft</option>
            <option value="publishing">Publishing</option>
            <option value="failed">Failed</option>
            <option value="active">Active</option>
          </select>
        </div>
      </section>

      <section className="card">
        <div className="draft-list">
          {filtered.length === 0 ? <div className="empty-state">Belum ada draft listing.</div> : filtered.map((draft) => (
            <div className="draft-row" key={draft.id}>
              <div className={`api-icon draft-platform plat-${draft.platform}`}>{platformLabel(draft.platform).slice(0, 2)}</div>
              <div className="fill">
                <div className="draft-title">{draft.title || draft.product_name}</div>
                <div className="draft-meta">{draft.store_name} - SKU: {draft.sku || '-'} - {draft.variant_count} variasi - {draft.price || '-'}</div>
                {draft.failed_reason && <div className="draft-error">{draft.failed_reason}</div>}
              </div>
              <span className={`pill pill-${draft.status === 'failed' ? 'danger' : draft.status === 'publishing' ? 'warn' : 'info'}`}>{statusText[draft.status] ?? draft.status}</span>
              <button className="btn btn-sm btn-primary" type="button" onClick={() => onPublish(draft.id)}>Kirim Draft</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default DraftPage
