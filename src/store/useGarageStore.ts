import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SavedBike } from '@/types'

/** Returns the primary motorcycle from a saved bikes list, falling back to the first bike. */
export function getPrimaryBikeFromList(bikes: SavedBike[]): SavedBike | undefined {
  if (!Array.isArray(bikes) || bikes.length === 0) return undefined
  return bikes.find((b) => b.isPrimary) || bikes[0]
}

interface GarageState {
  bikes: SavedBike[]
  addBike: (bike: Omit<SavedBike, 'id' | 'userId' | 'addedAt'>) => void
  removeBike: (id: string) => void
  setPrimaryBike: (id: string) => void
  getPrimaryBike: () => SavedBike | undefined
}

const DEFAULT_BIKES: SavedBike[] = [
  {
    id: 'bike-default-1',
    userId: 'guest',
    brandId: 'ktm',
    brandName: 'KTM',
    modelId: 'ktm-duke-390',
    modelName: '390 Duke',
    yearId: 'ktm-d390-2024',
    year: 2024,
    variantId: 'ktm-d390-24-gen3',
    variantName: 'Gen 3 LC4c',
    isPrimary: true,
    addedAt: new Date('2026-10-01'),
  },
]

export const useGarageStore = create<GarageState>()(
  persist(
    (set, get) => ({
      bikes: DEFAULT_BIKES,

      addBike: (bike) =>
        set((state) => {
          const newBike: SavedBike = {
            ...bike,
            id: `bike-${Date.now()}`,
            userId: 'guest',
            addedAt: new Date(),
            isPrimary: state.bikes.length === 0 ? true : bike.isPrimary,
          }
          const updated = newBike.isPrimary
            ? state.bikes.map((b) => ({ ...b, isPrimary: false }))
            : state.bikes
          return { bikes: [...updated, newBike] }
        }),

      removeBike: (id) =>
        set((state) => {
          const filtered = state.bikes.filter((b) => b.id !== id)
          if (filtered.length > 0 && !filtered.some((b) => b.isPrimary)) {
            filtered[0] = { ...filtered[0], isPrimary: true }
          }
          return { bikes: filtered }
        }),

      setPrimaryBike: (id) =>
        set((state) => ({
          bikes: state.bikes.map((b) => ({ ...b, isPrimary: b.id === id })),
        })),

      getPrimaryBike: () => getPrimaryBikeFromList(get().bikes),
    }),
    {
      name: 'motoparts-garage',
      merge: (persisted, current) => {
        const p = (persisted as Partial<GarageState>) || {}
        return {
          ...current,
          ...p,
          bikes: Array.isArray(p.bikes) ? p.bikes : current.bikes,
        }
      },
    }
  )
)
