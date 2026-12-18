import { create } from 'zustand'
import { Category, StoreSettings } from '@/types'

interface MetaState {
  categories: Category[]
  settings: StoreSettings
  loaded: boolean
  fetchMeta: () => Promise<void>
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'MOTOPARTS India',
  currency: 'INR',
  freeShippingThreshold: 1999,
  supportEmail: 'support@motoparts.in',
  supportPhone: '1800-102-6686',
  officeAddress: 'Bengaluru, Karnataka, India',
}

export const useMetaStore = create<MetaState>()((set) => ({
  categories: [],
  settings: DEFAULT_SETTINGS,
  loaded: false,
  fetchMeta: async () => {
    try {
      const [catRes, setRes] = await Promise.all([
        fetch('/api/catalog/categories', { cache: 'no-store' }),
        fetch('/api/admin/settings', { cache: 'no-store' }),
      ])
      const next: Partial<MetaState> = { loaded: true }
      if (catRes.ok) {
        const catJson = await catRes.json()
        if (Array.isArray(catJson.categories)) next.categories = catJson.categories
      }
      if (setRes.ok) {
        const setJson = await setRes.json()
        if (setJson.settings) next.settings = setJson.settings
      }
      set(next)
    } catch {
      set({ loaded: true })
    }
  },
}))
