import { create } from 'zustand'
import { SavedBike } from '@/types'

/** Returns the primary motorcycle from a saved bikes list, falling back to the first bike. */
export function getPrimaryBikeFromList(bikes: SavedBike[]): SavedBike | undefined {
  if (!Array.isArray(bikes) || bikes.length === 0) return undefined
  return bikes.find((b) => b.isPrimary) || bikes[0]
}

interface GarageState {
  bikes: SavedBike[]
  fetchGarage: () => Promise<void>
  addBike: (bike: Omit<SavedBike, 'id' | 'userId' | 'addedAt'>) => Promise<void>
  removeBike: (id: string) => Promise<void>
  setPrimaryBike: (id: string) => Promise<void>
}

export const useGarageStore = create<GarageState>()((set) => ({
  bikes: [],

  fetchGarage: async () => {
    try {
      const res = await fetch('/api/garage', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      set({ bikes: Array.isArray(data.bikes) ? data.bikes : [] })
    } catch {
      // ignore offline
    }
  },

  addBike: async (bike) => {
    const res = await fetch('/api/garage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bike),
    })
    if (res.ok) {
      const data = await res.json()
      set({ bikes: Array.isArray(data.bikes) ? data.bikes : [] })
    }
  },

  removeBike: async (id) => {
    const res = await fetch(`/api/garage?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      set({ bikes: Array.isArray(data.bikes) ? data.bikes : [] })
    }
  },

  setPrimaryBike: async (id) => {
    const res = await fetch('/api/garage', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      const data = await res.json()
      set({ bikes: Array.isArray(data.bikes) ? data.bikes : [] })
    }
  },
}))
