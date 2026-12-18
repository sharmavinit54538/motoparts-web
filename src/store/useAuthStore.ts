import { create } from 'zustand'
import { Address, Order } from '@/types'

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'admin'
}

interface AuthState {
  user: UserProfile | null
  hasAdmin: boolean
  isLoaded: boolean
  addresses: Address[]
  orders: Order[]
  refreshAuth: () => Promise<void>
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>
  register: (payload: {
    name: string
    email: string
    phone: string
    password: string
  }) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>
  setupAdmin: (payload: {
    name: string
    email: string
    phone: string
    password: string
  }) => Promise<{ ok: boolean; error?: string; user?: UserProfile }>
  logout: () => Promise<void>
  addAddress: (address: Omit<Address, 'id' | 'userId'>) => Promise<{ ok: boolean; address?: Address; error?: string }>
  removeAddress: (id: string) => Promise<void>
  setDefaultAddress: (id: string) => Promise<void>
  refreshOrders: () => Promise<void>
  addPlacedOrder: (order: Order) => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  hasAdmin: true,
  isLoaded: false,
  addresses: [],
  orders: [],

  refreshAuth: async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!res.ok) {
        set({ isLoaded: true })
        return
      }
      const data = await res.json()
      set({
        user: data.user || null,
        hasAdmin: Boolean(data.hasAdmin),
        addresses: Array.isArray(data.addresses) ? data.addresses : [],
        orders: Array.isArray(data.orders) ? data.orders : [],
        isLoaded: true,
      })
    } catch {
      set({ isLoaded: true })
    }
  },

  login: async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) return { ok: false, error: data.error || 'Sign in failed' }
      set({ user: data.user })
      await useAuthStore.getState().refreshAuth()
      return { ok: true, user: data.user }
    } catch {
      return { ok: false, error: 'Network error while signing in' }
    }
  },

  register: async (payload) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) return { ok: false, error: data.error || 'Registration failed' }
      set({ user: data.user })
      await useAuthStore.getState().refreshAuth()
      return { ok: true, user: data.user }
    } catch {
      return { ok: false, error: 'Network error while creating account' }
    }
  },

  setupAdmin: async (payload) => {
    try {
      const res = await fetch('/api/auth/admin-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) return { ok: false, error: data.error || 'Setup failed' }
      set({ user: data.user, hasAdmin: true })
      return { ok: true, user: data.user }
    } catch {
      return { ok: false, error: 'Network error during admin setup' }
    }
  },

  logout: async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined)
    set({ user: null, addresses: [], orders: [] })
  },

  addAddress: async (address) => {
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(address),
      })
      const data = await res.json()
      if (!res.ok) return { ok: false, error: data.error || 'Failed to save address' }
      set({ addresses: Array.isArray(data.addresses) ? data.addresses : [] })
      return { ok: true, address: data.address }
    } catch {
      return { ok: false, error: 'Network error while saving address' }
    }
  },

  removeAddress: async (id) => {
    const res = await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      set({ addresses: Array.isArray(data.addresses) ? data.addresses : [] })
    }
  },

  setDefaultAddress: async (id) => {
    const res = await fetch('/api/addresses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      const data = await res.json()
      set({ addresses: Array.isArray(data.addresses) ? data.addresses : [] })
    }
  },

  refreshOrders: async () => {
    const res = await fetch('/api/orders', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      set({ orders: Array.isArray(data.orders) ? data.orders : [] })
    }
  },

  addPlacedOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders.filter((o) => o.id !== order.id)],
    })),
}))
