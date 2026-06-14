import { useMemo, useState } from 'react'
import { PLATFORMS } from '../utils/platforms'

function BulkStockModal({ products, onClose, onSave }) {
  const [platform, setPlatform] = useState('')
  const [mode, setMode] = useState('add')
  const [value, setValue] = useState(1)
  const [note, setNote] = useState('')

  const affected = useMemo(() => {
    const rows = platform ? products.filter((product) => product.platform.includes(platform)) : products
    const variants = rows.flatMap((product) => product.variants).filter((variant) => mode === 'set' || variant.stok !== 999)
    return { products: rows.length, variants: variants.length }
  }, [mode, platform, products])

  const save = () => {
    onSave({
      platform: platform || null,
      mode,
      value: Number(value) || 0,
      note,
    })
  }

  return (
    <div className="modal-overlay open" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal modal-small" role="dialog" aria-modal="true">
        <div className="modal-header modal-title-row">
          <div>
            <div className="modal-title">Bulk Stok Marketplace</div>
            <div className="modal-sub">Update stok banyak produk sekaligus dari master lokal.</div>
          </div>
          <button className="btn btn-sm" type="button" onClick={onClose}>Tutup</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label" htmlFor="bulk-platform">Target Platform</label>
            <select id="bulk-platform" className="form-input" value={platform} onChange={(event) => setPlatform(event.target.value)}>
              <option value="">Semua platform</option>
              {PLATFORMS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
          <div className="bulk-mode-tabs">
            {[
              ['add', 'Tambah'],
              ['subtract', 'Kurangi'],
              ['set', 'Set Stok'],
            ].map(([key, label]) => (
              <button className={`bulk-tab ${mode === key ? 'active' : ''}`} type="button" key={key} onClick={() => setMode(key)}>{label}</button>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bulk-value">Jumlah</label>
            <input id="bulk-value" className="form-input" type="number" min="0" value={value} onChange={(event) => setValue(event.target.value)} />
          </div>
          <div className="bulk-impact">
            <strong>{affected.products}</strong> produk dan <strong>{affected.variants}</strong> SKU akan diproses.
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bulk-note">Catatan</label>
            <textarea id="bulk-note" rows="2" placeholder="cth: restock supplier / stok opname" value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="button" onClick={save}>Terapkan Bulk Stok</button>
        </div>
      </div>
    </div>
  )
}

export default BulkStockModal
