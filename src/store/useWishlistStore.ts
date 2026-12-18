import { create } from 'zustand'

interface WishlistState {
  productIds: string[]
  fetchWishlist: () => Promise<void>
  toggleWishlist: (productId: string) => Promise<boolean>
  clearWishlist: () => Promise<void>
}

export const useWishlistStore = create<WishlistState>()((set, get) => ({
  productIds: [],

  fetchWishlist: async () => {
    try {
      const res = await fetch('/api/wishlist', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      set({ productIds: Array.isArray(data.productIds) ? data.productIds : [] })
    } catch {
      // ignore offline
    }
  },

  toggleWishlist: async (productId) => {
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })
    if (!res.ok) return get().productIds.includes(productId)
    const data = await res.json()
    set({ productIds: Array.isArray(data.productIds) ? data.productIds : [] })
    return Boolean(data.added)
  },

  clearWishlist: async () => {
    const res = await fetch('/api/wishlist', { method: 'DELETE' })
    if (res.ok) {
      set({ productIds: [] })
    }
  },
}))
