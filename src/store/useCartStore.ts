import { create } from 'zustand'
import { CartItem, Product } from '@/types'

export interface CartTotals {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  itemCount: number
}

interface CartState {
  items: CartItem[]
  savedForLater: Product[]
  couponCode: string | null
  freeShippingThreshold: number
  totals: CartTotals
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  fetchCart: () => Promise<void>
  addItem: (product: Product, quantity?: number) => Promise<{ ok: boolean; error?: string }>
  removeItem: (productId: string) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  saveForLater: (productId: string) => Promise<void>
  moveToCart: (productId: string) => Promise<{ ok: boolean; error?: string }>
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>
  removeCoupon: () => Promise<void>
  clearCart: () => Promise<void>
}

const EMPTY_TOTALS: CartTotals = {
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
}

export function calculateCartTotals(
  items: CartItem[],
  _couponCode?: string | null,
  serverTotals?: CartTotals
): CartTotals {
  if (serverTotals) return serverTotals
  const safeItems = Array.isArray(items) ? items : []
  const subtotal = safeItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const itemCount = safeItems.reduce((sum, i) => sum + i.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= 1999 ? 0 : 99
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + shipping + tax
  return { subtotal, discount: 0, shipping, tax, total, itemCount }
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  savedForLater: [],
  couponCode: null,
  freeShippingThreshold: 1999,
  totals: EMPTY_TOTALS,
  isDrawerOpen: false,

  setDrawerOpen: (open) => set({ isDrawerOpen: open }),

  fetchCart: async () => {
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      set({
        items: Array.isArray(data.items) ? data.items : [],
        savedForLater: Array.isArray(data.savedForLater) ? data.savedForLater : [],
        couponCode: data.couponCode ?? null,
        freeShippingThreshold: Number(data.freeShippingThreshold || 1999),
        totals: data.totals || EMPTY_TOTALS,
      })
    } catch {
      // ignore transient offline errors
    }
  },

  addItem: async (product, quantity = 1) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', productId: product.id, quantity }),
      })
      const data = await res.json()
      if (!res.ok) return { ok: false, error: data.error || 'Could not add item to cart' }
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        freeShippingThreshold: Number(data.freeShippingThreshold || 1999),
        totals: data.totals || EMPTY_TOTALS,
        isDrawerOpen: true,
      })
      return { ok: true }
    } catch {
      return { ok: false, error: 'Network error updating cart' }
    }
  },

  removeItem: async (productId) => {
    const res = await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        totals: data.totals || EMPTY_TOTALS,
      })
    }
  },

  updateQuantity: async (productId, quantity) => {
    const res = await fetch('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    })
    if (res.ok) {
      const data = await res.json()
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        totals: data.totals || EMPTY_TOTALS,
      })
    }
  },

  saveForLater: async (productId) => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'saveForLater', productId }),
    })
    if (res.ok) {
      const data = await res.json()
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        totals: data.totals || EMPTY_TOTALS,
      })
    }
  },

  moveToCart: async (productId) => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'moveToCart', productId }),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.error || 'Could not move item to cart' }
    set({
      items: data.items || [],
      savedForLater: data.savedForLater || [],
      couponCode: data.couponCode ?? null,
      totals: data.totals || EMPTY_TOTALS,
      isDrawerOpen: true,
    })
    return { ok: true }
  },

  applyCoupon: async (code) => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'applyCoupon', code }),
    })
    const data = await res.json()
    if (!res.ok || !data.ok) {
      return { ok: false, message: data.error || 'Invalid coupon code' }
    }
    set({
      items: data.items || [],
      savedForLater: data.savedForLater || [],
      couponCode: data.couponCode ?? null,
      totals: data.totals || EMPTY_TOTALS,
    })
    return { ok: true, message: data.message || 'Coupon applied!' }
  },

  removeCoupon: async () => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'removeCoupon' }),
    })
    if (res.ok) {
      const data = await res.json()
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        totals: data.totals || EMPTY_TOTALS,
      })
    }
  },

  clearCart: async () => {
    const res = await fetch('/api/cart', { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      set({
        items: data.items || [],
        savedForLater: data.savedForLater || [],
        couponCode: data.couponCode ?? null,
        totals: data.totals || EMPTY_TOTALS,
      })
    } else {
      set({ items: [], couponCode: null, totals: EMPTY_TOTALS })
    }
  },
}))
