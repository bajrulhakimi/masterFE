import { useMemo, useState } from 'react'
import { colorFor } from '../utils/stock'
import { PLATFORMS, platformLabel } from '../utils/platforms'

const steps = ['Foto', 'Video', 'Nama', 'Kategori', 'Deskripsi', 'Variasi', 'Pengiriman', 'Review']
const colorPresets = ['Hitam', 'Mocca', 'Cream', 'Dusty Pink', 'Army', 'Navy', 'Putih', 'Grey', 'Sage', 'Lavender Muda', 'Olive', 'Maroon', 'Tosca', 'Rose']
const emojis = ['HIJAB', 'BERGO', 'PASHMINA', 'CIPUT', 'DRESS', 'BAG', 'TOP', 'SCARF']

const emptyForm = {
  name: '',
  sku: '',
  harga: '',
  emoji: 'HIJAB',
  platform: ['shopee', 'tiktok'],
  category1: '',
  category2: '',
  category3: '',
  description: '',
  bahan: '',
  motif: '',
  ukuran: '',
  gender: 'Wanita',
  berat: '',
}

function AddProductPage({ onSave }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [photos, setPhotos] = useState(Array(6).fill(null))
  const [videoName, setVideoName] = useState('')
  const [variants, setVariants] = useState([])
  const [draft, setDraft] = useState({ name: '', stok: 0, min: 5, sku: '' })
  const [sizes, setSizes] = useState([])
  const [couriers, setCouriers] = useState(['J&T', 'SPX'])
  const [error, setError] = useState('')

  const ready = useMemo(() => form.name.trim() && form.platform.length > 0 && variants.length > 0, [form.name, form.platform.length, variants.length])
  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const next = () => {
    if (step === 2 && !form.name.trim()) {
      setError('Nama produk wajib diisi.')
      return
    }
    if (step === 5 && variants.length === 0) {
      setError('Tambahkan minimal satu variasi warna.')
      return
    }
    setError('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  const prev = () => setStep((current) => Math.max(current - 1, 0))

  const togglePlatform = (platform) => {
    setForm((current) => ({
      ...current,
      platform: current.platform.includes(platform)
        ? current.platform.filter((item) => item !== platform)
        : [...current.platform, platform],
    }))
  }

  const setPhoto = (index, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      setPhotos((items) => items.map((item, itemIndex) => itemIndex === index ? event.target.result : item))
    }
    reader.readAsDataURL(file)
  }

  const addVariant = (name = draft.name) => {
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Nama variasi wajib diisi.')
      return
    }
    if (variants.some((variant) => variant.name.toLowerCase() === cleanName.toLowerCase())) {
      setError('Variasi sudah ada.')
      return
    }

    setVariants((items) => [...items, {
      name: cleanName,
      stok: Number(draft.stok) || 0,
      min: Number(draft.min) || 5,
      sku: draft.sku || `${form.sku || 'SKU'}-${cleanName.replace(/\s/g, '-').toUpperCase().slice(0, 8)}`,
      foto: null,
    }])
    setDraft({ name: '', stok: 0, min: 5, sku: '' })
    setError('')
  }

  const updateVariant = (index, field, value) => {
    setVariants((items) => items.map((item, itemIndex) => itemIndex === index
      ? { ...item, [field]: field === 'stok' || field === 'min' ? Number(value) || 0 : value }
      : item))
  }

  const toggleList = (value, setter) => {
    setter((items) => items.includes(value) ? items.filter((item) => item !== value) : [...items, value])
  }

  const applyTemplate = () => {
    updateForm('description', [
      'Bahan adem dan lembut',
      'Nyaman dipakai harian',
      'Tidak mudah kusut',
      'Warna sesuai foto katalog',
      '',
      `Bahan: ${form.bahan || 'Jersey premium'}`,
      `Ukuran: ${form.ukuran || '175 x 70 cm'}`,
    ].join('\n'))
  }

  const save = () => {
    if (!ready) {
      setError('Lengkapi nama produk, platform, dan minimal satu variasi.')
      return
    }

    onSave({
      name: form.name.trim(),
      sku: form.sku.trim(),
      harga: form.harga.trim() || '-',
      emoji: form.emoji,
      platform: form.platform,
      description: form.description,
      variants,
    })
    setStep(0)
    setForm(emptyForm)
    setPhotos(Array(6).fill(null))
    setVideoName('')
    setVariants([])
    setDraft({ name: '', stok: 0, min: 5, sku: '' })
    setSizes([])
    setCouriers(['J&T', 'SPX'])
    setError('')
  }

  return (
    <div className="wizard-wrap add-wizard-wrap">
      <div className="wizard-steps">
        {steps.map((label, index) => (
          <button className={`wstep ${index === step ? 'wstep-active' : ''} ${index < step ? 'wstep-done' : ''}`} type="button" key={label} onClick={() => index <= step && setStep(index)}>
            <span className="wstep-num">{index < step ? 'OK' : index + 1}</span>
            <span className="wstep-label">{label}</span>
          </button>
        ))}
      </div>
      <div className="progress-bar-wrap"><div className="progress-bar" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>

      <section className="wizard-card">
        {step === 0 && (
          <WizardPanel title="Upload Foto Produk Utama" subtitle="Upload hingga 6 foto produk dengan kualitas terbaik">
            <div className="foto-grid">
              {photos.map((photo, index) => (
                <label className={`foto-slot ${photo ? 'filled' : ''}`} key={index}>
                  {photo ? <img className="foto-slot-img" src={photo} alt={`Foto ${index + 1}`} /> : <><span className="foto-slot-icon">{index === 0 ? 'Cover' : '+'}</span><span className="foto-slot-label">{index === 0 ? 'Cover Utama' : `Foto ${index + 1}`}</span></>}
                  <input type="file" accept="image/*" hidden onChange={(event) => setPhoto(index, event.target.files?.[0])} />
                  {photo && <button className="foto-del" type="button" onClick={(event) => { event.preventDefault(); setPhotos((items) => items.map((item, itemIndex) => itemIndex === index ? null : item)) }}>x</button>}
                </label>
              ))}
            </div>
            <TipBox title="Urutan foto yang bagus" items={['Produk paling menarik sebagai cover', 'Detail bahan / tekstur', 'Semua warna tersedia', 'Dipakai model', 'Close up jahitan', 'Ukuran / size chart']} />
          </WizardPanel>
        )}

        {step === 1 && (
          <WizardPanel title="Upload Video Produk" subtitle="Video pendek membantu pembeli melihat detail produk">
            <label className="video-upload-box">
              <strong>{videoName || 'Klik untuk pilih video'}</strong>
              <span>MP4/MOV, ideal 15-30 detik</span>
              <input type="file" accept="video/*" hidden onChange={(event) => setVideoName(event.target.files?.[0]?.name ?? '')} />
            </label>
            <TipBox title="Video yang bagus memperlihatkan" items={['Detail produk dari beberapa sudut', 'Tekstur bahan terlihat jelas', 'Semua pilihan warna', 'Produk dipakai model']} />
          </WizardPanel>
        )}

        {step === 2 && (
          <WizardPanel title="Isi Nama Produk" subtitle="Nama produk yang baik membuat produk lebih mudah ditemukan">
            <div className="form-group">
              <label className="form-label" htmlFor="new-name">Nama Produk *</label>
              <input id="new-name" className="form-input" value={form.name} maxLength="120" placeholder="Pashmina Jersey Premium Stretch Adem Anti Gerah Hijab Wanita" onChange={(event) => updateForm('name', event.target.value)} />
              <div className="char-count">{form.name.length} / 120 karakter</div>
            </div>
            <div className="rumus-grid">
              {['Jenis Produk', 'Bahan', 'Kelebihan', 'Keyword'].map((item) => <div className="rumus-item" key={item}><div className="rumus-item-label">{item}</div><div className="rumus-item-hint">Isi kata yang dicari pembeli</div></div>)}
            </div>
            <div className="color-chip-row">
              {emojis.map((item) => <button className={`color-chip ${form.emoji === item ? 'selected-chip' : ''}`} type="button" key={item} onClick={() => updateForm('emoji', item)}>{item}</button>)}
            </div>
          </WizardPanel>
        )}

        {step === 3 && (
          <WizardPanel title="Kategori Produk" subtitle="Pilih kategori paling spesifik agar produk mudah ditemukan">
            <div className="form-grid wizard-form-grid">
              <SelectField label="Kategori Utama" value={form.category1} onChange={(value) => updateForm('category1', value)} options={['Fashion Muslim', 'Aksesoris Fashion', 'Perlengkapan Rumah']} />
              <SelectField label="Sub Kategori" value={form.category2} onChange={(value) => updateForm('category2', value)} options={['Hijab', 'Pashmina', 'Bergo', 'Ciput', 'Tas']} />
              <SelectField label="Tipe Produk" value={form.category3} onChange={(value) => updateForm('category3', value)} options={['Jersey', 'Viscose', 'Satin', 'Instan', 'Premium']} />
            </div>
            <div className="kat-path">{[form.category1, form.category2, form.category3].filter(Boolean).join(' > ') || 'Belum ada kategori dipilih'}</div>
          </WizardPanel>
        )}

        {step === 4 && (
          <WizardPanel title="Deskripsi dan Atribut" subtitle="Isi detail produk agar pembeli yakin sebelum checkout">
            <div className="form-group">
              <label className="form-label" htmlFor="new-desc">Deskripsi Produk</label>
              <button className="desc-template" type="button" onClick={applyTemplate}>Pakai template deskripsi</button>
              <textarea id="new-desc" className="form-input" rows="7" value={form.description} onChange={(event) => updateForm('description', event.target.value)} />
            </div>
            <div className="form-grid wizard-form-grid">
              <InputField label="Bahan" value={form.bahan} onChange={(value) => updateForm('bahan', value)} placeholder="Jersey" />
              <InputField label="Motif" value={form.motif} onChange={(value) => updateForm('motif', value)} placeholder="Polos" />
              <InputField label="Ukuran" value={form.ukuran} onChange={(value) => updateForm('ukuran', value)} placeholder="175x70cm" />
              <SelectField label="Gender" value={form.gender} onChange={(value) => updateForm('gender', value)} options={['Wanita', 'Pria', 'Unisex', 'Anak']} />
            </div>
          </WizardPanel>
        )}

        {step === 5 && (
          <WizardPanel title="Variasi, Stok, SKU" subtitle="Tiap warna bisa punya stok minimum dan SKU sendiri">
            <div className="check-row platform-checks">
              {PLATFORMS.map((item) => <label key={item.key}><input type="checkbox" checked={form.platform.includes(item.key)} onChange={() => togglePlatform(item.key)} /> {item.label}</label>)}
            </div>
            <div className="form-grid wizard-form-grid">
              <InputField label="SKU Utama" value={form.sku} onChange={(value) => updateForm('sku', value)} placeholder="PSH-INNER-01" />
              <InputField label="Harga Utama" value={form.harga} onChange={(value) => updateForm('harga', value)} placeholder="Rp34.999" />
            </div>
            <div className="color-chip-row">
              {colorPresets.map((color) => <button className="color-chip" type="button" key={color} onClick={() => addVariant(color)}><span className="color-dot" style={{ background: colorFor(color) }} />{color}</button>)}
            </div>
            <div className="variant-draft">
              <input className="form-input" value={draft.name} placeholder="Nama warna" onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} />
              <input className="form-input" type="number" min="0" value={draft.stok} placeholder="Stok" onChange={(event) => setDraft((current) => ({ ...current, stok: event.target.value }))} />
              <input className="form-input" type="number" min="0" value={draft.min} placeholder="Min" onChange={(event) => setDraft((current) => ({ ...current, min: event.target.value }))} />
              <button className="btn btn-primary" type="button" onClick={() => addVariant()}>Tambah Warna</button>
            </div>
            <div className="var-cards">
              {variants.length === 0 ? <div className="empty-state small">Belum ada variasi warna.</div> : variants.map((variant, index) => (
                <div className="var-card" key={variant.name}>
                  <div className="var-card-head">
                    <span className="var-card-dot" style={{ background: colorFor(variant.name) }} />
                    <div className="var-card-name">{variant.name}</div>
                    <button className="btn btn-sm btn-danger" type="button" onClick={() => setVariants((items) => items.filter((_, itemIndex) => itemIndex !== index))}>Hapus</button>
                  </div>
                  <div className="var-card-fields inline-fields">
                    <input className="form-input" type="number" min="0" value={variant.stok} onChange={(event) => updateVariant(index, 'stok', event.target.value)} />
                    <input className="form-input" type="number" min="0" value={variant.min} onChange={(event) => updateVariant(index, 'min', event.target.value)} />
                    <input className="form-input" value={variant.sku} onChange={(event) => updateVariant(index, 'sku', event.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </WizardPanel>
        )}

        {step === 6 && (
          <WizardPanel title="Pengiriman" subtitle="Tentukan berat dan kurir aktif untuk toko online">
            <InputField label="Berat Produk (gram)" type="number" value={form.berat} onChange={(value) => updateForm('berat', value)} placeholder="200" />
            <div className="kurir-grid">
              {['J&T', 'SPX', 'AnterAja', 'Ninja', 'JNE', 'SiCepat'].map((courier) => (
                <button className={`kurir-item ${couriers.includes(courier) ? 'active' : ''}`} type="button" key={courier} onClick={() => toggleList(courier, setCouriers)}>
                  <span className="kurir-name">{courier}</span>
                  <span className="kurir-check">{couriers.includes(courier) ? 'OK' : ''}</span>
                </button>
              ))}
            </div>
            <div className="color-chip-row">
              {['S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((size) => <button className={`color-chip ${sizes.includes(size) ? 'selected-chip' : ''}`} type="button" key={size} onClick={() => toggleList(size, setSizes)}>{size}</button>)}
            </div>
          </WizardPanel>
        )}

        {step === 7 && (
          <WizardPanel title="Review dan Simpan" subtitle="Periksa ulang sebelum produk masuk dashboard stok">
            <div className="review-section"><div className="review-label">Foto</div><div className="review-val">{photos.filter(Boolean).length} foto, video {videoName ? 'ada' : 'belum ada'}</div></div>
            <div className="review-section"><div className="review-label">Produk</div><div className="review-val">{form.emoji} - {form.name || '-'}</div></div>
            <div className="review-section"><div className="review-label">SKU & Harga</div><div className="review-val">{form.sku || '-'} - {form.harga || '-'}</div></div>
            <div className="review-section"><div className="review-label">Platform</div><div className="review-tags">{form.platform.map((item) => <span className="review-tag" key={item}>{platformLabel(item)}</span>)}</div></div>
            <div className="review-section"><div className="review-label">Variasi</div><div className="review-tags">{variants.map((variant) => <span className="review-tag" key={variant.name}>{variant.name} ({variant.stok})</span>)}</div></div>
            <div className="review-section"><div className="review-label">Pengiriman</div><div className="review-val">{form.berat || '-'} gram - {couriers.join(', ')}</div></div>
          </WizardPanel>
        )}

        {error && <div className="form-error wizard-error">{error}</div>}
        <div className="wizard-footer">
          <button className="btn" type="button" onClick={prev} disabled={step === 0}>Kembali</button>
          <div className="wf-right">
            {step < steps.length - 1 ? <button className="btn btn-primary" type="button" onClick={next}>Lanjut</button> : <button className="btn btn-primary" type="button" disabled={!ready} onClick={save}>Simpan & Tampilkan</button>}
          </div>
        </div>
      </section>
    </div>
  )
}

function WizardPanel({ title, subtitle, children }) {
  return (
    <>
      <div className="wizard-head">
        <div className="wizard-head-icon orange">+</div>
        <div>
          <div className="wizard-step-title">{title}</div>
          <div className="wizard-step-desc">{subtitle}</div>
        </div>
      </div>
      <div className="wizard-body">{children}</div>
    </>
  )
}

function InputField({ label, value, onChange, placeholder, type = 'text' }) {
  return <div className="form-group"><label className="form-label">{label}</label><input className="form-input" type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></div>
}

function SelectField({ label, value, onChange, options }) {
  return <div className="form-group"><label className="form-label">{label}</label><select className="form-input" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Pilih</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></div>
}

function TipBox({ title, items }) {
  return <div className="foto-tips"><strong>{title}</strong><div className="foto-order-list">{items.map((item, index) => <div className="foto-order-item" key={item}><span className="foto-order-num">{index + 1}</span><span className="foto-order-text">{item}</span></div>)}</div></div>
}

export default AddProductPage
