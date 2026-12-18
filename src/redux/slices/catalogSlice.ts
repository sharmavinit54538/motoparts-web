import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { SEARCH_PERSIST_KEY } from '@/lib/api/config'
import { apiRequest } from '@/lib/api/httpClient'
import { mapBrand, mapCategory, mapProduct, mapReview } from '@/lib/api/mappers'
import { Brand, Category, Product, ProductReview, SearchSuggestion } from '@/types'
import {
  BackendBrand,
  BackendCategory,
  BackendProduct,
  BackendReview,
  BackendSearchSuggestion,
  ProductListQuery,
} from '@/types/api'

interface PersistedSearchPrefs {
  recentSearches: string[]
  recentlyViewedIds: string[]
  deliveryLocation: string
  deliveryPincode: string
}

function readSearchPrefs(): PersistedSearchPrefs {
  if (typeof window === 'undefined') {
    return { recentSearches: [], recentlyViewedIds: [], deliveryLocation: '', deliveryPincode: '' }
  }
  try {
    const raw = window.localStorage.getItem(SEARCH_PERSIST_KEY)
    const legacyRaw = !raw ? window.localStorage.getItem('motoparts-search') : null
    const parsed = raw ? JSON.parse(raw) : legacyRaw ? JSON.parse(legacyRaw)?.state : null
    return {
      recentSearches: Array.isArray(parsed?.recentSearches) ? parsed.recentSearches : [],
      recentlyViewedIds: Array.isArray(parsed?.recentlyViewedIds) ? parsed.recentlyViewedIds : [],
      deliveryLocation: typeof parsed?.deliveryLocation === 'string' ? parsed.deliveryLocation : '',
      deliveryPincode: typeof parsed?.deliveryPincode === 'string' ? parsed.deliveryPincode : '',
    }
  } catch {
    return { recentSearches: [], recentlyViewedIds: [], deliveryLocation: '', deliveryPincode: '' }
  }
}

function writeSearchPrefs(prefs: PersistedSearchPrefs): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SEARCH_PERSIST_KEY, JSON.stringify(prefs))
  } catch {
    // ignore
  }
}

export interface CatalogState {
  products: Product[]
  selectedProduct: Product | null
  relatedProducts: Product[]
  productReviews: ProductReview[]
  categories: Category[]
  brands: Brand[]
  featured: Product[]
  bestSellers: Product[]
  newArrivals: Product[]
  suggestions: SearchSuggestion[]
  recentSearches: string[]
  recentlyViewedIds: string[]
  deliveryLocation: string
  deliveryPincode: string
  loading: boolean
  error: string | null
}

const initialState: CatalogState = {
  products: [],
  selectedProduct: null,
  relatedProducts: [],
  productReviews: [],
  categories: [],
  brands: [],
  featured: [],
  bestSellers: [],
  newArrivals: [],
  suggestions: [],
  recentSearches: [],
  recentlyViewedIds: [],
  deliveryLocation: '',
  deliveryPincode: '',
  loading: false,
  error: null,
}

export const fetchCatalogProductsThunk = createAsyncThunk(
  'catalog/fetchProducts',
  async (params: ProductListQuery | undefined, { rejectWithValue }) => {
    const sp = new URLSearchParams()
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') sp.set(k, String(v))
      }
    }
    const qs = sp.toString() ? `?${sp.toString()}` : ''
    const res = await apiRequest<BackendProduct[]>(`/api/v1/products${qs}`, { skipAuth: true })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapProduct)
  }
)

export const fetchCategoriesThunk = createAsyncThunk(
  'catalog/fetchCategories',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendCategory[]>('/api/v1/categories?include_subcategories=true', {
      skipAuth: true,
    })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapCategory)
  }
)

export const fetchBrandsThunk = createAsyncThunk(
  'catalog/fetchBrands',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendBrand[]>('/api/v1/brands?page=1&limit=100', {
      skipAuth: true,
    })
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapBrand)
  }
)

export const fetchSearchSuggestionsThunk = createAsyncThunk(
  'catalog/fetchSuggestions',
  async ({ q, limit = 10 }: { q: string; limit?: number }) => {
    if (!q.trim()) return [] as SearchSuggestion[]
    const res = await apiRequest<BackendSearchSuggestion[]>(
      `/api/v1/search/suggestions?q=${encodeURIComponent(q.trim())}&limit=${limit}`,
      { skipAuth: true }
    )
    if (!res.ok || !Array.isArray(res.data)) return [] as SearchSuggestion[]
    return res.data
  }
)

export const fetchProductDetailThunk = createAsyncThunk(
  'catalog/fetchProductDetail',
  async (productIdOrSlug: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendProduct>(
      `/api/v1/products/${encodeURIComponent(productIdOrSlug)}`,
      { skipAuth: true }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapProduct(res.data)
  }
)

export const fetchProductReviewsThunk = createAsyncThunk(
  'catalog/fetchReviews',
  async (productId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendReview[]>(
      `/api/v1/products/${encodeURIComponent(productId)}/reviews`,
      { skipAuth: true }
    )
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapReview)
  }
)

export const submitProductReviewThunk = createAsyncThunk(
  'catalog/submitReview',
  async (
    payload: { productId: string; rating: number; title?: string; comment?: string; images?: string[] },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendReview>(
      `/api/v1/products/${encodeURIComponent(payload.productId)}/reviews`,
      {
        method: 'POST',
        body: JSON.stringify({
          rating: payload.rating,
          title: payload.title,
          comment: payload.comment,
          images: payload.images || [],
        }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchProductReviewsThunk(payload.productId))
    return { review: mapReview(res.data), message: res.message }
  }
)

export const markReviewHelpfulThunk = createAsyncThunk(
  'catalog/markReviewHelpful',
  async (reviewId: string, { rejectWithValue }) => {
    const res = await apiRequest<{ id: string; helpful: number }>(
      `/api/v1/reviews/${encodeURIComponent(reviewId)}/helpful`,
      { method: 'POST', skipAuth: true }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    hydrateSearchPreferences(state) {
      const prefs = readSearchPrefs()
      state.recentSearches = prefs.recentSearches
      state.recentlyViewedIds = prefs.recentlyViewedIds
      state.deliveryLocation = prefs.deliveryLocation
      state.deliveryPincode = prefs.deliveryPincode
    },
    addRecentSearch(state, action: PayloadAction<string>) {
      const clean = action.payload.trim()
      if (!clean) return
      const filtered = state.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase())
      state.recentSearches = [clean, ...filtered].slice(0, 6)
      writeSearchPrefs({
        recentSearches: state.recentSearches,
        recentlyViewedIds: state.recentlyViewedIds,
        deliveryLocation: state.deliveryLocation,
        deliveryPincode: state.deliveryPincode,
      })
    },
    clearRecentSearches(state) {
      state.recentSearches = []
      writeSearchPrefs({
        recentSearches: [],
        recentlyViewedIds: state.recentlyViewedIds,
        deliveryLocation: state.deliveryLocation,
        deliveryPincode: state.deliveryPincode,
      })
    },
    addRecentlyViewed(state, action: PayloadAction<string>) {
      const filtered = state.recentlyViewedIds.filter((id) => id !== action.payload)
      state.recentlyViewedIds = [action.payload, ...filtered].slice(0, 8)
      writeSearchPrefs({
        recentSearches: state.recentSearches,
        recentlyViewedIds: state.recentlyViewedIds,
        deliveryLocation: state.deliveryLocation,
        deliveryPincode: state.deliveryPincode,
      })
    },
    setDeliveryLocation(state, action: PayloadAction<{ city: string; pincode: string }>) {
      state.deliveryLocation = action.payload.city
      state.deliveryPincode = action.payload.pincode
      writeSearchPrefs({
        recentSearches: state.recentSearches,
        recentlyViewedIds: state.recentlyViewedIds,
        deliveryLocation: state.deliveryLocation,
        deliveryPincode: state.deliveryPincode,
      })
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogProductsThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCatalogProductsThunk.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload
      })
      .addCase(fetchCatalogProductsThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || null
      })
      .addCase(fetchCategoriesThunk.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(fetchBrandsThunk.fulfilled, (state, action) => {
        state.brands = action.payload
      })
      .addCase(fetchSearchSuggestionsThunk.fulfilled, (state, action) => {
        state.suggestions = action.payload
      })
      .addCase(fetchProductDetailThunk.fulfilled, (state, action) => {
        state.selectedProduct = action.payload
      })
      .addCase(fetchProductReviewsThunk.fulfilled, (state, action) => {
        state.productReviews = action.payload
      })
      .addCase(markReviewHelpfulThunk.fulfilled, (state, action) => {
        const idx = state.productReviews.findIndex((r) => r.id === action.payload.id)
        if (idx !== -1) {
          state.productReviews[idx].helpful = action.payload.helpful
        }
      })
  },
})

export const {
  hydrateSearchPreferences,
  addRecentSearch,
  clearRecentSearches,
  addRecentlyViewed,
  setDeliveryLocation,
} = catalogSlice.actions
export default catalogSlice.reducer
