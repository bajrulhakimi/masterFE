import { useMemo, useState } from 'react'
import { colorFor, stockDisplay, variantStatus, statusLabel } from '../utils/stock'

function StockModal({ product, onClose, onSave }) {
  const [mode, setMode] = useState('individual')
  const [note, setNote] = useState('')
  const [bulkValue, setBulkValue] = useState(0)
  const [deltaValue, setDeltaValue] = useState(10)
  const [variants, setVariants] = useState(product.variants.map((variant) => ({ ...variant })))

  const total = useMemo(() => variants.reduce((sum, variant) => sum + (variant.stok === 999 ? 0 : Number(variant.stok || 0)), 0), [variants])

  const setStock = (index, stok) => {
    setVariants((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, stok: Number(stok) || 0 } : item))
  }

  const adjustStock = (index, amount) => {
    setVariants((items) => items.map((item, itemIndex) => {
      if (itemIndex !== index || item.stok === 999) return item
      return { ...item, stok: Math.max(0, Number(item.stok || 0) + amount) }
    }))
  }

  const applyBulk = () => {
    setVariants((items) => items.map((item) => ({ ...item, stok: Number(bulkValue) || 0 })))
  }

  const applyDelta = () => {
    const value = Number(deltaValue) || 0
    setVariants((items) => items.map((item) => item.stok === 999 ? item : { ...item, stok: mode === 'tambah' ? item.stok + value : Math.max(0, item.stok - value) }))
  }

  return (
    <div className="modal-overlay open" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header modal-title-row">
          <div>
            <div className="modal-title">Update Stok - {product.name}</div>
            <div className="modal-sub">{product.variants.length} variasi - SKU: {product.sku}</div>
          </div>
          <button className="btn btn-sm" type="button" onClick={onClose}>Tutup</button>
        </div>
        <div className="modal-body">
          <div className="bulk-mode-tabs">
            {[
              ['individual', 'Per Warna'],
              ['bulk', 'Semua Sekaligus'],
              ['tambah', 'Tambah Semua'],
              ['kurang', 'Kurangi Semua'],
            ].map(([key, label]) => (
              <button className={`bulk-tab ${mode === key ? 'active' : ''}`} type="button" key={key} onClick={() => setMode(key)}>{label}</button>
            ))}
          </div>

          {mode === 'bulk' && (
            <div className="bulk-bar">
              <label>Set semua warna:</label>
              <input className="bulk-input" type="number" value={bulkValue} min="0" onChange={(event) => setBulkValue(event.target.value)} />
              <button className="btn btn-primary btn-sm" type="button" onClick={applyBulk}>Terapkan</button>
              {[0, 10, 25, 50, 100, 999].map((value) => <button className="btn btn-sm" type="button" key={value} onClick={() => setBulkValue(value)}>{value === 999 ? 'Unlimited' : value}</button>)}
            </div>
          )}

          {(mode === 'tambah' || mode === 'kurang') && (
            <div className="bulk-bar">
              <label>{mode === 'tambah' ? 'Tambah ke semua:' : 'Kurangi dari semua:'}</label>
              <input className="bulk-input" type="number" value={deltaValue} min="1" onChange={(event) => setDeltaValue(event.target.value)} />
              <button className="btn btn-primary btn-sm" type="button" onClick={applyDelta}>Terapkan</button>
            </div>
          )}

          {variants.map((variant, index) => {
            const status = variantStatus(variant)
            return (
              <div className="var-edit-row" key={variant.name}>
                <span className="color-dot" style={{ background: colorFor(variant.name) }} />
                <span className="var-edit-name">{variant.name}</span>
                <span className={`stok-badge stok-badge-${status === 'danger' ? 'danger' : status === 'warn' ? 'warn' : 'ok'}`}>{statusLabel(status)}</span>
                <span className="var-edit-cur">saat ini: <strong>{stockDisplay(product.variants[index])}</strong></span>
                <div className="stock-stepper">
                  <button className="step-btn" type="button" onClick={() => adjustStock(index, -1)}>-1</button>
                  <button className="step-btn" type="button" onClick={() => adjustStock(index, 1)}>+1</button>
                  <button className="step-btn" type="button" onClick={() => adjustStock(index, 10)}>+10</button>
                </div>
                <input className="var-edit-input" type="number" min="0" value={variant.stok} onChange={(event) => setStock(index, event.target.value)} />
              </div>
            )
          })}
          <div className="form-group">
            <label className="form-label" htmlFor="modal-note">Catatan</label>
            <textarea id="modal-note" rows="2" placeholder="cth: restock dari supplier" value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <div className="modal-total-info">Total stok: {total} unit</div>
          <button className="btn" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="button" onClick={() => onSave(product, variants, note)}>Simpan & Update</button>
        </div>
      </div>
    </div>
  )
}

export default StockModal
