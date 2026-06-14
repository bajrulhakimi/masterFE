import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchState, createProduct, updateProduct, updateStock, bulkUpdateStock, deleteProduct, clearHistory, createStoreApi, toggleStoreApi, updateStoreApi, deleteStoreApi, syncAllStores, syncProduct, generateProductDrafts, publishListingDraft, getTikTokAuthUrl, exchangeTikTokCode, importTikTokProducts } from './api/stockManager'
import { DEFAULT_STATE } from './data/defaultState'
import { downloadStockCsv } from './utils/export'
import { metricsFrom, productStatus, statusCounts, variantAlerts } from './utils/stock'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import ProductPage from './components/ProductPage'
import NotificationPage from './components/NotificationPage'
import HistoryPage from './components/HistoryPage'
import AddProductPage from './components/AddProductPage'
import ApiPage from './components/ApiPage'
import StockModal from './components/StockModal'
import BulkStockModal from './components/BulkStockModal'
import ProductEditModal from './components/ProductEditModal'
import StoreEditModal from './components/StoreEditModal'
import ConfirmModal from './components/ConfirmModal'
import DraftPage from './components/DraftPage'
import './styles/stock-manager.css'
import './styles/app.css'

const pages = {
  dashboard: 'Dashboard',
  produk: 'Produk & Stok',
  draft: 'Draft Listing Seller',
  notifikasi: 'Notifikasi',
  histori: 'Histori Perubahan',
  tambah: 'Tambah Produk Baru',
  api: 'Koneksi API Platform',
}

function App() {
  const [state, setState] = useState(DEFAULT_STATE)
  const [activePage, setActivePage] = useState('dashboard')
  const [activeTab, setActiveTab] = useState('semua')
  const [toast, setToast] = useState('')
  const [editing, setEditing] = useState(null)
  const [bulkStockOpen, setBulkStockOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [editingStore, setEditingStore] = useState(null)
  const [storeModalOpen, setStoreModalOpen] = useState(false)
  const [deletingStore, setDeletingStore] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [loading, setLoading] = useState(true)

  const notify = useCallback((message) => setToast(message), [])

  useEffect(() => {
    fetchState()
      .then(setState)
      .catch(() => notify('Backend belum aktif, memakai data contoh.'))
      .finally(() => setLoading(false))
  }, [notify])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const products = useMemo(() => state.products ?? [], [state.products])
  const apis = useMemo(() => state.apis ?? [], [state.apis])
  const history = useMemo(() => state.history ?? [], [state.history])
  const syncLogs = useMemo(() => state.sync_logs ?? [], [state.sync_logs])
  const listingDrafts = useMemo(() => state.listing_drafts ?? [], [state.listing_drafts])

  const metrics = useMemo(() => metricsFrom(products), [products])
  const alerts = useMemo(() => variantAlerts(products), [products])
  const problemProducts = useMemo(() => products.filter((product) => productStatus(product) !== 'ok'), [products])
  const tabs = useMemo(() => statusCounts(products), [products])

  const navigate = (page) => setActivePage(page)

  const saveStock = async (product, variants, note) => {
    try {
      const nextState = await updateStock(product.id, variants, note)
      setState(nextState)
      notify('Stok berhasil diupdate.')
    } catch {
      notify('Gagal menyimpan stok. Pastikan Laravel API berjalan.')
    } finally {
      setEditing(null)
    }
  }

  const saveBulkStock = async (payload) => {
    try {
      const nextState = await bulkUpdateStock(payload)
      setState(nextState)
      notify('Bulk stok berhasil diterapkan.')
    } catch {
      notify('Gagal menerapkan bulk stok. Cek backend lokal.')
    } finally {
      setBulkStockOpen(false)
    }
  }

  const removeProduct = async () => {
    if (!deleting) return
    try {
      const nextState = await deleteProduct(deleting.id)
      setState(nextState)
      notify('Produk dihapus.')
    } catch {
      notify('Gagal menghapus produk.')
    } finally {
      setDeleting(null)
    }
  }

  const saveNewProduct = async (payload) => {
    try {
      const nextState = await createProduct(payload)
      setState(nextState)
      setActivePage('draft')
      notify('Produk berhasil ditambah dan draft seller dibuat.')
    } catch {
      notify('Gagal menambah produk. Cek koneksi Laravel API.')
    }
  }

  const saveProduct = async (id, payload) => {
    try {
      const nextState = await updateProduct(id, payload)
      setState(nextState)
      notify('Produk berhasil diperbarui.')
    } catch {
      notify('Gagal menyimpan perubahan produk.')
    } finally {
      setEditingProduct(null)
    }
  }

  const toggleApi = async (id) => {
    try {
      const nextState = await toggleStoreApi(id)
      setState(nextState)
      notify('Status koneksi toko diperbarui.')
    } catch {
      notify('Gagal memperbarui koneksi API.')
    }
  }

  const openStoreModal = (store = null) => {
    setEditingStore(store)
    setStoreModalOpen(true)
  }

  const saveStore = async (id, payload) => {
    try {
      const { auth_code: authCode, ...storePayload } = payload
      let nextState = id ? await updateStoreApi(id, storePayload) : await createStoreApi(storePayload)

      if (id && authCode) {
        nextState = await exchangeTikTokCode(id, authCode)
      }

      setState(nextState)
      notify(authCode ? 'TikTok berhasil di-authorize.' : id ? 'Pengaturan toko disimpan.' : 'Toko baru ditambahkan.')
    } catch {
      notify('Gagal menyimpan pengaturan toko.')
    } finally {
      setEditingStore(null)
      setStoreModalOpen(false)
    }
  }

  const removeStore = async () => {
    if (!deletingStore) return
    try {
      const nextState = await deleteStoreApi(deletingStore.id)
      setState(nextState)
      notify('Toko dihapus.')
    } catch {
      notify('Gagal menghapus toko.')
    } finally {
      setDeletingStore(null)
    }
  }

  const syncStores = async () => {
    try {
      const nextState = await syncAllStores()
      setState(nextState)
      notify('Sinkronisasi dijalankan untuk toko yang terhubung.')
    } catch {
      notify('Sinkronisasi gagal. Cek koneksi API dan backend.')
    }
  }

  const syncOneProduct = async (id) => {
    try {
      const nextState = await syncProduct(id)
      setState(nextState)
      notify('Sinkronisasi produk dijalankan.')
    } catch {
      notify('Gagal sinkron produk.')
    }
  }

  const makeDrafts = async (id) => {
    try {
      const nextState = await generateProductDrafts(id)
      setState(nextState)
      setActivePage('draft')
      notify('Draft seller dibuat ulang untuk produk ini.')
    } catch {
      notify('Gagal membuat draft seller.')
    }
  }

  const publishDraft = async (id) => {
    try {
      const nextState = await publishListingDraft(id)
      setState(nextState)
      notify('Draft diproses. Cek status dan log sinkronisasi.')
    } catch {
      notify('Gagal memproses draft.')
    }
  }

  const authorizeTikTok = async (id) => {
    try {
      const { auth_url: authUrl } = await getTikTokAuthUrl(id)
      window.open(authUrl, '_blank', 'noopener,noreferrer')
      notify('Halaman authorization TikTok dibuka. Setelah approve, kembali ke web lalu import produk.')
    } catch {
      notify('Gagal membuat link authorization TikTok. Isi App Key dan App Secret dulu.')
    }
  }

  const importFromTikTok = async (id) => {
    try {
      const nextState = await importTikTokProducts(id)
      setState(nextState)
      notify('Produk TikTok berhasil diimpor.')
    } catch {
      notify('Import gagal. Pastikan toko sudah authorize dan Shop Cipher terisi.')
    }
  }

  const wipeHistory = async () => {
    try {
      const nextState = await clearHistory()
      setState(nextState)
      notify('Histori dihapus.')
    } catch {
      notify('Gagal menghapus histori.')
    }
  }

  const exportCsv = () => {
    downloadStockCsv(products)
    notify('Data stok diekspor.')
  }

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        apis={apis}
        alertCount={problemProducts.length}
        notificationCount={alerts.length}
        onNavigate={navigate}
      />

      <main className="main">
        <div className="topnav">
          <div className="page-title">{loading ? 'Memuat data...' : pages[activePage]}</div>
          <div className="topnav-actions">
            <button className="btn btn-sm" type="button" onClick={exportCsv}>Export CSV</button>
            <button className="btn btn-blue btn-sm" type="button" onClick={() => setBulkStockOpen(true)}>Bulk Stok</button>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => navigate('tambah')}>+ Tambah Produk</button>
          </div>
        </div>

        <div className="content">
          {activePage === 'dashboard' && (
            <Dashboard
              products={products}
              apis={apis}
              history={history}
              metrics={metrics}
              alerts={alerts}
              problemProducts={problemProducts}
              onNavigate={navigate}
            />
          )}
          {activePage === 'produk' && (
            <ProductPage
              activeTab={activeTab}
              products={products}
              tabs={tabs}
              onChangeTab={setActiveTab}
              onEditStock={setEditing}
              onEditProduct={setEditingProduct}
              onSyncProduct={syncOneProduct}
              onDraftProduct={makeDrafts}
              onDelete={setDeleting}
            />
          )}
          {activePage === 'draft' && <DraftPage drafts={listingDrafts} onPublish={publishDraft} />}
          {activePage === 'notifikasi' && <NotificationPage alerts={alerts} onEdit={setEditing} />}
          {activePage === 'histori' && <HistoryPage history={history} onClear={wipeHistory} />}
          {activePage === 'tambah' && <AddProductPage onSave={saveNewProduct} />}
          {activePage === 'api' && <ApiPage apis={apis} products={products} syncLogs={syncLogs} onToggle={toggleApi} onEdit={openStoreModal} onDelete={setDeletingStore} onTikTokAuth={authorizeTikTok} onTikTokImport={importFromTikTok} onSync={syncStores} />}
        </div>
      </main>

      {editing && <StockModal product={editing} onClose={() => setEditing(null)} onSave={saveStock} />}
      {bulkStockOpen && <BulkStockModal products={products} onClose={() => setBulkStockOpen(false)} onSave={saveBulkStock} />}
      {editingProduct && <ProductEditModal product={editingProduct} onClose={() => setEditingProduct(null)} onSave={saveProduct} />}
      {storeModalOpen && <StoreEditModal store={editingStore} onClose={() => { setEditingStore(null); setStoreModalOpen(false) }} onSave={saveStore} />}
      {deletingStore && (
        <ConfirmModal
          title="Hapus Koneksi Toko?"
          description={`${deletingStore.name} akan dihapus dari daftar koneksi. Produk dan stok tidak ikut terhapus.`}
          onCancel={() => setDeletingStore(null)}
          onConfirm={removeStore}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Hapus Produk?"
          description={`${deleting.name} dan semua variasinya akan dihapus permanen. Histori tetap tersimpan.`}
          onCancel={() => setDeleting(null)}
          onConfirm={removeProduct}
        />
      )}
      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </div>
  )
}

export default App
