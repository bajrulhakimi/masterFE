const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8010/api'
const endpoint = `${API_BASE}/stock-manager`

async function jsonRequest(path = '', options = {}) {
  const response = await fetch(`${endpoint}${path}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API error ${response.status}`)
  }

  return response.json()
}

export const fetchState = () => jsonRequest()

export const createProduct = (payload) => jsonRequest('/products', {
  method: 'POST',
  body: JSON.stringify(payload),
})

export const updateProduct = (id, payload) => jsonRequest(`/products/${id}`, {
  method: 'PUT',
  body: JSON.stringify(payload),
})

export const updateStock = (id, variants, note) => jsonRequest(`/products/${id}/stock`, {
  method: 'PUT',
  body: JSON.stringify({ variants, note }),
})

export const bulkUpdateStock = (payload) => jsonRequest('/stock/bulk', {
  method: 'POST',
  body: JSON.stringify(payload),
})

export const deleteProduct = (id) => jsonRequest(`/products/${id}`, {
  method: 'DELETE',
})

export const clearHistory = () => jsonRequest('/history', {
  method: 'DELETE',
})

export const createStoreApi = (payload) => jsonRequest('/apis', {
  method: 'POST',
  body: JSON.stringify(payload),
})

export const toggleStoreApi = (id) => jsonRequest(`/apis/${id}`, {
  method: 'PATCH',
})

export const updateStoreApi = (id, payload) => jsonRequest(`/apis/${id}`, {
  method: 'PUT',
  body: JSON.stringify(payload),
})

export const deleteStoreApi = (id) => jsonRequest(`/apis/${id}`, {
  method: 'DELETE',
})

export const syncAllStores = () => jsonRequest('/sync', {
  method: 'POST',
})

export const syncProduct = (id) => jsonRequest(`/products/${id}/sync`, {
  method: 'POST',
})

export const generateProductDrafts = (id) => jsonRequest(`/products/${id}/drafts`, {
  method: 'POST',
})

export const publishListingDraft = (id) => jsonRequest(`/listing-drafts/${id}/publish`, {
  method: 'POST',
})

export const getTikTokAuthUrl = (id) => jsonRequest(`/tiktok/auth/${id}`)

export const exchangeTikTokCode = (id, code) => jsonRequest(`/tiktok/token/${id}`, {
  method: 'POST',
  body: JSON.stringify({ code }),
})

export const importTikTokProducts = (id) => jsonRequest(`/tiktok/import/${id}`, {
  method: 'POST',
})
