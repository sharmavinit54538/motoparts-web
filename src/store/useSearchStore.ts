import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SearchState {
  recentSearches: string[]
  recentlyViewedIds: string[]
  deliveryLocation: string
  deliveryPincode: string
  addRecentSearch: (query: string) => void
  clearRecentSearches: () => void
  addRecentlyViewed: (productId: string) => void
  setDeliveryLocation: (city: string, pincode: string) => void
}

export const POPULAR_SEARCHES = [
  'Brembo Brake Pads',
  'Motul 7100 10W-50',
  'Classic 350 Chain Kit',
  '390 Duke Air Filter',
  'NGK Iridium Spark Plug',
  'Apollo Alpha H1',
]

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      recentSearches: ['390 Duke Brake Pads', 'Royal Enfield Oil Filter'],
      recentlyViewedIds: ['prod-01', 'prod-02', 'prod-03', 'prod-05'],
      deliveryLocation: 'Bengaluru',
      deliveryPincode: '560038',

      addRecentSearch: (query) =>
        set((state) => {
          const clean = query.trim()
          if (!clean) return state
          const filtered = state.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase())
          return { recentSearches: [clean, ...filtered].slice(0, 6) }
        }),

      clearRecentSearches: () => set({ recentSearches: [] }),

      addRecentlyViewed: (productId) =>
        set((state) => {
          const filtered = state.recentlyViewedIds.filter((id) => id !== productId)
          return { recentlyViewedIds: [productId, ...filtered].slice(0, 8) }
        }),

      setDeliveryLocation: (city, pincode) => set({ deliveryLocation: city, deliveryPincode: pincode }),
    }),
    {
      name: 'motoparts-search',
      merge: (persisted, current) => {
        const p = (persisted as Partial<SearchState>) || {}
        return {
          ...current,
          ...p,
          recentSearches: Array.isArray(p.recentSearches) ? p.recentSearches : current.recentSearches,
          recentlyViewedIds: Array.isArray(p.recentlyViewedIds)
            ? p.recentlyViewedIds
            : current.recentlyViewedIds,
        }
      },
    }
  )
)
