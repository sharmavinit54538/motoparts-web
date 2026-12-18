import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WishlistState {
  productIds: string[]
  toggleWishlist: (productId: string) => boolean
  isWishlisted: (productId: string) => boolean
  clearWishlist: () => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: ['prod-01', 'prod-03', 'prod-06'],

      toggleWishlist: (productId) => {
        const exists = get().productIds.includes(productId)
        set((state) => ({
          productIds: exists
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        }))
        return !exists
      },

      isWishlisted: (productId) => get().productIds.includes(productId),

      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: 'motoparts-wishlist',
      merge: (persisted, current) => {
        const p = (persisted as Partial<WishlistState>) || {}
        return {
          ...current,
          ...p,
          productIds: Array.isArray(p.productIds) ? p.productIds : current.productIds,
        }
      },
    }
  )
)
