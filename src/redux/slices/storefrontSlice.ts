import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest } from '@/lib/api/httpClient'
import {
  DEFAULT_STORE_SETTINGS,
  mapCategory,
  mapOffer,
  mapPublicSettings,
} from '@/lib/api/mappers'
import { Category, Coupon, StoreSettings } from '@/types'
import { BackendBanner, BackendCategory, BackendCMSPage, BackendOffer } from '@/types/api'

export interface StorefrontState {
  categories: Category[]
  settings: StoreSettings
  banners: BackendBanner[]
  offers: Coupon[]
  cmsPages: BackendCMSPage[]
  loaded: boolean
  loading: boolean
  error: string | null
}

const initialState: StorefrontState = {
  categories: [],
  settings: DEFAULT_STORE_SETTINGS,
  banners: [],
  offers: [],
  cmsPages: [],
  loaded: false,
  loading: false,
  error: null,
}

export const fetchMetaThunk = createAsyncThunk('storefront/fetchMeta', async () => {
  const [catRes, setRes] = await Promise.all([
    apiRequest<BackendCategory[]>('/api/v1/categories?include_subcategories=true', { skipAuth: true }),
    apiRequest<Record<string, unknown>>('/api/v1/settings/public', { skipAuth: true }),
  ])

  const categories =
    catRes.ok && Array.isArray(catRes.data) ? catRes.data.map(mapCategory) : []
  const settings =
    setRes.ok && setRes.data ? mapPublicSettings(setRes.data) : DEFAULT_STORE_SETTINGS

  return { categories, settings }
})

export const fetchBannersThunk = createAsyncThunk(
  'storefront/fetchBanners',
  async (position: string | undefined, { rejectWithValue }) => {
    const qs = position ? `?position=${encodeURIComponent(position)}` : ''
    const res = await apiRequest<BackendBanner[]>(`/api/v1/banners${qs}`, { skipAuth: true })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const fetchOffersThunk = createAsyncThunk(
  'storefront/fetchOffers',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendOffer[]>('/api/v1/offers', { skipAuth: true })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapOffer)
  }
)

export const fetchCmsPagesThunk = createAsyncThunk(
  'storefront/fetchCmsPages',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendCMSPage[]>('/api/v1/pages', { skipAuth: true })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const submitContactInquiryThunk = createAsyncThunk(
  'storefront/submitContact',
  async (
    payload: { name: string; email: string; phone?: string; subject?: string; message: string },
    { rejectWithValue }
  ) => {
    const res = await apiRequest<{ id: string; status: string; created_at: string }>(
      '/api/v1/contact',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
    if (!res.ok) return rejectWithValue(res.message)
    return { data: res.data, message: res.message }
  }
)

const storefrontSlice = createSlice({
  name: 'storefront',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMetaThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchMetaThunk.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        if (action.payload.categories.length > 0) {
          state.categories = action.payload.categories
        }
        state.settings = action.payload.settings
      })
      .addCase(fetchMetaThunk.rejected, (state) => {
        state.loading = false
        state.loaded = true
      })
      .addCase(fetchBannersThunk.fulfilled, (state, action) => {
        state.banners = action.payload
      })
      .addCase(fetchOffersThunk.fulfilled, (state, action) => {
        state.offers = action.payload
      })
      .addCase(fetchCmsPagesThunk.fulfilled, (state, action) => {
        state.cmsPages = action.payload
      })
  },
})

export default storefrontSlice.reducer
