import {
  API_ORIGIN,
  AUTH_STORAGE_KEY,
  SESSION_STORAGE_KEY,
} from './config'
import { ApiResponse, AuthTokenBundle, RefreshTokenResponse } from '@/types/api'
import { UserProfile } from '@/types'
import { mapUser } from './mappers'

export interface StoredAuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
  user: UserProfile | null
}

export function hasStoredCartOrAuth(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return Boolean(
      window.localStorage.getItem(SESSION_STORAGE_KEY) ||
        window.localStorage.getItem(AUTH_STORAGE_KEY)
    )
  } catch {
    return false
  }
}

export function getOrCreateCartSessionId(): string {
  if (typeof window === 'undefined') return ''
  try {
    let sid = window.localStorage.getItem(SESSION_STORAGE_KEY)
    if (!sid) {
      sid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `sess_${crypto.randomUUID()}`
          : `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`
      window.localStorage.setItem(SESSION_STORAGE_KEY, sid)
    }
    return sid
  } catch {
    return ''
  }
}

export function readStoredAuth(): StoredAuthSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredAuthSession
    if (!parsed?.accessToken && !parsed?.refreshToken) return null
    return parsed
  } catch {
    return null
  }
}

export function writeStoredAuth(session: StoredAuthSession | null): void {
  if (typeof window === 'undefined') return
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    } else {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
    }
  } catch {
    // ignore storage quota errors
  }
}

export function toStoredAuthFromBundle(bundle: AuthTokenBundle): StoredAuthSession {
  return {
    accessToken: bundle.access_token,
    refreshToken: bundle.refresh_token,
    expiresAt: Date.now() + (bundle.expires_in || 900) * 1000,
    user: bundle.user ? mapUser(bundle.user) : null,
  }
}

let refreshPromise: Promise<StoredAuthSession | null> | null = null

export async function refreshAuthTokensSingleFlight(): Promise<StoredAuthSession | null> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const current = readStoredAuth()
    if (!current?.refreshToken) {
      writeStoredAuth(null)
      return null
    }
    try {
      const res = await fetch(`${API_ORIGIN}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: current.refreshToken }),
      })
      if (!res.ok) {
        writeStoredAuth(null)
        return null
      }
      const json = (await res.json()) as ApiResponse<RefreshTokenResponse>
      const data = json?.data
      if (!data?.access_token || !data?.refresh_token) {
        writeStoredAuth(null)
        return null
      }
      const next: StoredAuthSession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + (data.expires_in || 900) * 1000,
        user: current.user,
      }
      writeStoredAuth(next)
      return next
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export interface ApiFetchOptions extends RequestInit {
  skipAuth?: boolean
  rawResponse?: boolean
}

/**
 * Direct FastAPI fetch helper for thunks or binary downloads (PDF invoices, CSV exports).
 * Uses single-flight JWT refresh on 401 and attaches X-Session-Id automatically.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<{ ok: boolean; status: number; data: T | null; message: string; raw?: Response }> {
  const { skipAuth = false, rawResponse = false, headers: customHeaders, ...rest } = options
  const url = path.startsWith('http') ? path : `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`

  const buildHeaders = (token?: string) => {
    const h = new Headers(customHeaders)
    const sessionId = getOrCreateCartSessionId()
    if (sessionId && !h.has('X-Session-Id')) {
      h.set('X-Session-Id', sessionId)
    }
    if (!skipAuth && token && !h.has('Authorization')) {
      h.set('Authorization', `Bearer ${token}`)
    }
    if (
      rest.body &&
      !(rest.body instanceof FormData) &&
      !h.has('Content-Type')
    ) {
      h.set('Content-Type', 'application/json')
    }
    return h
  }

  let auth = readStoredAuth()
  let res = await fetch(url, {
    ...rest,
    headers: buildHeaders(auth?.accessToken),
  })

  if (res.status === 401 && !skipAuth && auth?.refreshToken && !path.includes('/auth/refresh')) {
    const refreshed = await refreshAuthTokensSingleFlight()
    if (refreshed?.accessToken) {
      res = await fetch(url, {
        ...rest,
        headers: buildHeaders(refreshed.accessToken),
      })
    }
  }

  if (rawResponse) {
    return {
      ok: res.ok,
      status: res.status,
      data: null,
      message: res.ok ? 'OK' : `Request failed (${res.status})`,
      raw: res,
    }
  }

  if (res.status === 204) {
    return { ok: true, status: 204, data: null, message: 'OK' }
  }

  const text = await res.text()
  let parsed: Record<string, unknown> | null = null
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : null
  } catch {
    parsed = null
  }

  if (!res.ok) {
    const message =
      (parsed?.message as string) ||
      (parsed?.detail as string) ||
      (parsed?.error as string) ||
      `Request failed (${res.status})`
    return { ok: false, status: res.status, data: null, message }
  }

  const payload = parsed && 'data' in parsed ? (parsed.data as T) : (parsed as T)
  return {
    ok: true,
    status: res.status,
    data: payload,
    message: (parsed?.message as string) || 'OK',
  }
}
