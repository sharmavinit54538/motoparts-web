const rawApiOrigin = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

// Avoid 2s IPv6 ::1 TCP fallback timeout on Windows when Uvicorn binds 127.0.0.1
export const API_ORIGIN = rawApiOrigin.replace('://localhost:8000', '://127.0.0.1:8000')

export const API_V1_PREFIX = '/api/v1'
export const API_V1_BASE_URL = `${API_ORIGIN}${API_V1_PREFIX}`

export const STATIC_STORAGE_PREFIX = '/storage'
export const STATIC_PRODUCT_IMAGES_PREFIX = '/images/products'

export const AUTH_STORAGE_KEY = 'motoparts_auth_v1'
export const SESSION_STORAGE_KEY = 'motoparts_session_id'
export const SEARCH_PERSIST_KEY = 'motoparts_search_v1'

/**
 * Resolves backend relative static asset paths (`/storage/...`, `/images/products/...`)
 * to full FastAPI origin URLs while keeping local Next.js `/images/*.svg` icons relative.
 */
export function resolveMediaUrl(url?: string | null, fallback = '/images/engine.svg'): string {
  if (!url) return fallback
  const trimmed = url.trim()
  if (!trimmed) return fallback
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed
  }
  if (trimmed.startsWith('/storage/') || trimmed.startsWith('/images/products/')) {
    return `${API_ORIGIN}${trimmed}`
  }
  if (trimmed.startsWith('storage/')) {
    return `${API_ORIGIN}/${trimmed}`
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (!err) return fallback
  if (typeof err === 'string') return err
  if (typeof err === 'object') {
    const obj = err as Record<string, unknown>
    if (typeof obj.data === 'object' && obj.data !== null) {
      const data = obj.data as Record<string, unknown>
      if (typeof data.message === 'string' && data.message) return data.message
      if (typeof data.error === 'string' && data.error) return data.error
      if (typeof data.detail === 'string' && data.detail) return data.detail
    }
    if (typeof obj.message === 'string' && obj.message) return obj.message
    if (typeof obj.error === 'string' && obj.error) return obj.error
  }
  return fallback
}
