import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest, readStoredAuth } from '@/lib/api/httpClient'
import { mapBikeBrand, mapProduct, mapSavedBike } from '@/lib/api/mappers'
import { BikeBrand, Product, SavedBike } from '@/types'
import {
  BackendBikeBrand,
  BackendProduct,
  BackendSavedBike,
  CompatibilityCheckParams,
  CompatibilityCheckResponse,
  GarageBikeCreateRequest,
} from '@/types/api'

const GUEST_GARAGE_KEY = 'motoparts_guest_garage_v1'

function readGuestGarage(): SavedBike[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(GUEST_GARAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as SavedBike[]) : []
  } catch {
    return []
  }
}

function writeGuestGarage(bikes: SavedBike[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(GUEST_GARAGE_KEY, JSON.stringify(bikes))
  } catch {
    // ignore storage errors
  }
}

function isCustomerAuthenticated(): boolean {
  const auth = readStoredAuth()
  return Boolean(auth?.accessToken && auth?.user?.role === 'customer')
}

/** Returns the primary motorcycle from a saved bikes list, falling back to the first bike. */
export function getPrimaryBikeFromList(bikes: SavedBike[]): SavedBike | undefined {
  if (!Array.isArray(bikes) || bikes.length === 0) return undefined
  return bikes.find((b) => b.isPrimary) || bikes[0]
}

export interface GarageState {
  bikes: SavedBike[]
  bikeBrands: BikeBrand[]
  compatibleParts: Product[]
  lastCompatibilityCheck: CompatibilityCheckResponse | null
  loading: boolean
  error: string | null
}

const initialState: GarageState = {
  bikes: [],
  bikeBrands: [],
  compatibleParts: [],
  lastCompatibilityCheck: null,
  loading: false,
  error: null,
}

export const fetchBikeBrandsThunk = createAsyncThunk(
  'garage/fetchBikeBrands',
  async (includeHierarchy: boolean = true, { rejectWithValue }) => {
    const res = await apiRequest<BackendBikeBrand[]>(
      `/api/v1/bike-brands?include_hierarchy=${includeHierarchy}`,
      { skipAuth: true }
    )
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapBikeBrand)
  }
)

export const fetchGarageThunk = createAsyncThunk('garage/fetch', async () => {
  if (!isCustomerAuthenticated()) {
    return readGuestGarage()
  }
  const res = await apiRequest<BackendSavedBike[]>('/api/v1/garage')
  if (!res.ok || !Array.isArray(res.data)) {
    return readGuestGarage()
  }
  return res.data.map(mapSavedBike)
})

export const addGarageBikeThunk = createAsyncThunk(
  'garage/addBike',
  async (
    bike: Omit<SavedBike, 'id' | 'userId' | 'addedAt'>,
    { getState, dispatch, rejectWithValue }
  ) => {
    if (!isCustomerAuthenticated()) {
      const state = getState() as { garage: GarageState }
      const existing = state.garage.bikes
      const makePrimary = bike.isPrimary || existing.length === 0
      const created: SavedBike = {
        ...bike,
        id: `guest-bike-${Date.now()}`,
        isPrimary: makePrimary,
        addedAt: new Date().toISOString(),
      }
      const next = [
        created,
        ...existing.map((b) => (makePrimary ? { ...b, isPrimary: false } : b)),
      ]
      writeGuestGarage(next)
      return next
    }

    const payload: GarageBikeCreateRequest = {
      brand_id: bike.brandId,
      model_id: bike.modelId,
      year_id: bike.yearId,
      variant_id: bike.variantId,
      is_primary: bike.isPrimary,
      nickname: bike.nickname ?? undefined,
      registration_number: bike.registrationNumber ?? undefined,
    }
    const res = await apiRequest<BackendSavedBike>('/api/v1/garage', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (!res.ok) return rejectWithValue(res.message)
    const listAction = await dispatch(fetchGarageThunk())
    return (listAction.payload as SavedBike[]) || []
  }
)

export const removeGarageBikeThunk = createAsyncThunk(
  'garage/removeBike',
  async (bikeId: string, { getState, dispatch, rejectWithValue }) => {
    if (!isCustomerAuthenticated()) {
      const state = getState() as { garage: GarageState }
      const next = state.garage.bikes.filter((b) => b.id !== bikeId)
      if (next.length > 0 && !next.some((b) => b.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true }
      }
      writeGuestGarage(next)
      return next
    }
    const res = await apiRequest(`/api/v1/garage/${encodeURIComponent(bikeId)}`, {
      method: 'DELETE',
    })
    if (!res.ok) return rejectWithValue(res.message)
    const listAction = await dispatch(fetchGarageThunk())
    return (listAction.payload as SavedBike[]) || []
  }
)

export const setPrimaryGarageBikeThunk = createAsyncThunk(
  'garage/setPrimaryBike',
  async (bikeId: string, { getState, dispatch, rejectWithValue }) => {
    if (!isCustomerAuthenticated()) {
      const state = getState() as { garage: GarageState }
      const next = state.garage.bikes.map((b) => ({ ...b, isPrimary: b.id === bikeId }))
      writeGuestGarage(next)
      return next
    }
    const res = await apiRequest<BackendSavedBike>(
      `/api/v1/garage/${encodeURIComponent(bikeId)}/primary`,
      { method: 'PATCH' }
    )
    if (!res.ok) return rejectWithValue(res.message)
    const listAction = await dispatch(fetchGarageThunk())
    return (listAction.payload as SavedBike[]) || []
  }
)

export const fetchGarageCompatiblePartsThunk = createAsyncThunk(
  'garage/compatibleParts',
  async (params: { page?: number; limit?: number; category_id?: string } | undefined) => {
    if (!isCustomerAuthenticated()) return [] as Product[]
    const sp = new URLSearchParams()
    if (params?.page) sp.set('page', String(params.page))
    if (params?.limit) sp.set('limit', String(params.limit))
    if (params?.category_id) sp.set('category_id', params.category_id)
    const qs = sp.toString() ? `?${sp.toString()}` : ''
    const res = await apiRequest<BackendProduct[]>(`/api/v1/garage/compatible-parts${qs}`)
    if (!res.ok || !Array.isArray(res.data)) return [] as Product[]
    return res.data.map(mapProduct)
  }
)

export const checkCompatibilityThunk = createAsyncThunk(
  'garage/checkCompatibility',
  async (params: CompatibilityCheckParams, { rejectWithValue }) => {
    const sp = new URLSearchParams({
      product_id: params.product_id,
      bike_brand_id: params.bike_brand_id,
      bike_model_id: params.bike_model_id,
      bike_year: String(params.bike_year),
    })
    if (params.bike_variant_id) sp.set('bike_variant_id', params.bike_variant_id)
    const res = await apiRequest<CompatibilityCheckResponse>(
      `/api/v1/compatibility/check?${sp.toString()}`,
      { skipAuth: true }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

const garageSlice = createSlice({
  name: 'garage',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBikeBrandsThunk.fulfilled, (state, action) => {
        state.bikeBrands = action.payload
      })
      .addCase(fetchGarageThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchGarageThunk.fulfilled, (state, action) => {
        state.loading = false
        state.bikes = action.payload
      })
      .addCase(fetchGarageThunk.rejected, (state) => {
        state.loading = false
      })
      .addCase(addGarageBikeThunk.fulfilled, (state, action) => {
        state.bikes = action.payload
      })
      .addCase(removeGarageBikeThunk.fulfilled, (state, action) => {
        state.bikes = action.payload
      })
      .addCase(setPrimaryGarageBikeThunk.fulfilled, (state, action) => {
        state.bikes = action.payload
      })
      .addCase(fetchGarageCompatiblePartsThunk.fulfilled, (state, action) => {
        state.compatibleParts = action.payload
      })
      .addCase(checkCompatibilityThunk.fulfilled, (state, action) => {
        state.lastCompatibilityCheck = action.payload
      })
  },
})

export default garageSlice.reducer
