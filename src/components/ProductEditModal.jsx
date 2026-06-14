import { useState } from 'react'
import { colorFor } from '../utils/stock'
import { PLATFORMS } from '../utils/platforms'

function ProductEditModal({ product, onClose, onSave }) {
  const [form, setForm] = useState({
    name: product.name,
    sku: product.sku ?? '',
    harga: product.harga ?? '',
    emoji: product.emoji ?? 'PROD',
    description: product.description ?? '',
    platform: product.platform ?? [],
  })
  const [variants, setVariants] = useState(product.variants.map((variant) => ({ ...variant, sku: variant.sku ?? '' })))
  const [draft, setDraft] = useState({ name: '', stok: 0, min: 5, sku: '' })
  const [error, setError] = useState('')

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  const updateVariant = (index, field, value) => {
    setVariants((items) => items.map((item, itemIndex) => itemIndex === index
      ? { ...item, [field]: field === 'stok' || field === 'min' ? Number(value) || 0 : value }
      : item))
  }

  const togglePlatform = (platform) => {
    setForm((current) => ({
      ...current,
      platform: current.platform.includes(platform)
        ? current.platform.filter((item) => item !== platform)
        : [...current.platform, platform],
    }))
  }

  const addVariant = () => {
    const name = draft.name.trim()
    if (!name) {
      setError('Nama variasi wajib diisi.')
      return
    }
    if (variants.some((variant) => variant.name.toLowerCase() === name.toLowerCase())) {
      setError('Nama variasi sudah ada.')
      return
    }
    setVariants((items) => [...items, { ...draft, name, stok: Number(draft.stok) || 0, min: Number(draft.min) || 5 }])
    setDraft({ name: '', stok: 0, min: 5, sku: '' })
    setError('')
  }

  const save = () => {
    if (!form.name.trim() || form.platform.length === 0 || variants.length === 0) {
      setError('Nama, platform, dan minimal satu variasi wajib diisi.')
      return
    }
    onSave(product.id, { ...form, name: form.name.trim(), variants })
  }

  return (
    <div className="modal-overlay open" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal modal-wide" role="dialog" aria-modal="true">
        <div className="modal-header modal-title-row">
          <div>
            <div className="modal-title">Edit Produk</div>
            <div className="modal-sub">Ubah informasi produk, platform, dan variasinya.</div>
          </div>
          <button className="btn btn-sm" type="button" onClick={onClose}>Tutup</button>
        </div>
        <div className="modal-body">
          <div className="form-grid modal-form-grid">
            <div className="form-group span-2">
              <label className="form-label" htmlFor="edit-name">Nama Produk</label>
              <input id="edit-name" className="form-input" value={form.name} onChange={(event) => updateForm('name', event.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-sku">SKU Utama</label>
              <input id="edit-sku" className="form-input" value={form.sku} onChange={(event) => updateForm('sku', event.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-harga">Harga</label>
              <input id="edit-harga" className="form-input" value={form.harga} onChange={(event) => updateForm('harga', event.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-label">Label</label>
              <input id="edit-label" className="form-input" value={form.emoji} onChange={(event) => updateForm('emoji', event.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Platform</label>
              <div className="check-row">
                {PLATFORMS.map((item) => <label key={item.key}><input type="checkbox" checked={form.platform.includes(item.key)} onChange={() => togglePlatform(item.key)} /> {item.label}</label>)}
              </div>
            </div>
            <div className="form-group span-2">
              <label className="form-label" htmlFor="edit-desc">Deskripsi</label>
              <textarea id="edit-desc" rows="3" value={form.description} onChange={(event) => updateForm('description', event.target.value)} />
            </div>
          </div>

          <div className="modal-section-title">Variasi Produk</div>
          <div className="variant-edit-list">
            {variants.map((variant, index) => (
              <div className="variant-edit-row" key={`${variant.name}-${index}`}>
                <span className="color-dot" style={{ background: colorFor(variant.name) }} />
                <input className="form-input" value={variant.name} onChange={(event) => updateVariant(index, 'name', event.target.value)} />
                <input className="form-input" type="number" min="0" value={variant.stok} onChange={(event) => updateVariant(index, 'stok', event.target.value)} />
                <input className="form-input" type="number" min="0" value={variant.min} onChange={(event) => updateVariant(index, 'min', event.target.value)} />
                <input className="form-input" value={variant.sku} placeholder="SKU variasi" onChange={(event) => updateVariant(index, 'sku', event.target.value)} />
                <button className="btn btn-sm btn-danger" type="button" onClick={() => setVariants((items) => items.filter((_, itemIndex) => itemIndex !== index))}>Hapus</button>
              </div>
            ))}
          </div>

          <div className="variant-draft">
            <input className="form-input" value={draft.name} placeholder="Warna baru" onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
            <input className="form-input" type="number" min="0" value={draft.stok} placeholder="Stok" onChange={(event) => setDraft((current) => ({ ...current, stok: event.target.value }))} />
            <input className="form-input" type="number" min="0" value={draft.min} placeholder="Min" onChange={(event) => setDraft((current) => ({ ...current, min: event.target.value }))} />
            <input className="form-input" value={draft.sku} placeholder="SKU" onChange={(event) => setDraft((current) => ({ ...current, sku: event.target.value }))} />
            <button className="btn btn-blue" type="button" onClick={addVariant}>Tambah Variasi</button>
          </div>
          {error && <div className="form-error">{error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn" type="button" onClick={onClose}>Batal</button>
          <button className="btn btn-primary" type="button" onClick={save}>Simpan Produk</button>
        </div>
      </div>
    </div>
  )
}

export default ProductEditModal
