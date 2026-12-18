import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest, readStoredAuth } from '@/lib/api/httpClient'
import { mapCart, mapProduct } from '@/lib/api/mappers'
import { WishlistItem } from '@/types'
import { BackendCart, BackendWishlistItem } from '@/types/api'

const GUEST_WISHLIST_KEY = 'motoparts_guest_wishlist_v1'

function readGuestWishlistIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function writeGuestWishlistIds(ids: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids))
  } catch {
    // ignore storage errors
  }
}

function isCustomerAuthenticated(): boolean {
  const auth = readStoredAuth()
  return Boolean(auth?.accessToken && auth?.user?.role === 'customer')
}

export interface WishlistState {
  items: WishlistItem[]
  productIds: string[]
  loading: boolean
  error: string | null
}

const initialState: WishlistState = {
  items: [],
  productIds: [],
  loading: false,
  error: null,
}

export const fetchWishlistThunk = createAsyncThunk('wishlist/fetch', async () => {
  if (!isCustomerAuthenticated()) {
    const guestIds = readGuestWishlistIds()
    return { items: [] as WishlistItem[], productIds: guestIds }
  }
  const res = await apiRequest<BackendWishlistItem[]>('/api/v1/wishlist')
  if (!res.ok || !Array.isArray(res.data)) {
    return { items: [] as WishlistItem[], productIds: readGuestWishlistIds() }
  }
  const items: WishlistItem[] = res.data.map((w) => ({
    id: w.id,
    productId: w.product_id,
    product: mapProduct(w.product),
    addedAt: w.added_at,
  }))
  return {
    items,
    productIds: items.map((i) => i.productId),
  }
})

export const toggleWishlistThunk = createAsyncThunk(
  'wishlist/toggle',
  async (productId: string, { getState, dispatch }) => {
    const state = getState() as { wishlist: WishlistState }
    const exists = state.wishlist.productIds.includes(productId)

    if (!isCustomerAuthenticated()) {
      const nextIds = exists
        ? state.wishlist.productIds.filter((id) => id !== productId)
        : [productId, ...state.wishlist.productIds]
      writeGuestWishlistIds(nextIds)
      return { added: !exists, productIds: nextIds, items: state.wishlist.items }
    }

    if (exists) {
      await apiRequest(`/api/v1/wishlist/items/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      })
      await dispatch(fetchWishlistThunk())
      return { added: false }
    } else {
      await apiRequest('/api/v1/wishlist/items', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId }),
      })
      await dispatch(fetchWishlistThunk())
      return { added: true }
    }
  }
)

export const checkWishlistThunk = createAsyncThunk(
  'wishlist/check',
  async (productId: string, { rejectWithValue }) => {
    const res = await apiRequest<{ is_wishlisted: boolean }>(
      `/api/v1/wishlist/check/${encodeURIComponent(productId)}`
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return { productId, isWishlisted: res.data.is_wishlisted }
  }
)

export const moveWishlistToCartThunk = createAsyncThunk(
  'wishlist/moveToCart',
  async (productId: string, { dispatch, rejectWithValue }) => {
    const res = await apiRequest<BackendCart>(
      `/api/v1/wishlist/items/${encodeURIComponent(productId)}/move-to-cart`,
      { method: 'POST' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchWishlistThunk())
    return mapCart(res.data)
  }
)

export const clearWishlistThunk = createAsyncThunk('wishlist/clear', async (_, { getState }) => {
  const state = getState() as { wishlist: WishlistState }
  if (!isCustomerAuthenticated()) {
    writeGuestWishlistIds([])
    return
  }
  await Promise.all(
    state.wishlist.productIds.map((id) =>
      apiRequest(`/api/v1/wishlist/items/${encodeURIComponent(id)}`, { method: 'DELETE' })
    )
  )
})

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    hydrateGuestWishlist(state) {
      if (!isCustomerAuthenticated()) {
        state.productIds = readGuestWishlistIds()
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlistThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchWishlistThunk.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.items
        state.productIds = action.payload.productIds
      })
      .addCase(fetchWishlistThunk.rejected, (state) => {
        state.loading = false
      })
      .addCase(toggleWishlistThunk.fulfilled, (state, action) => {
        if (action.payload.productIds) {
          state.productIds = action.payload.productIds
        }
      })
      .addCase(clearWishlistThunk.fulfilled, (state) => {
        state.items = []
        state.productIds = []
      })
  },
})

export const { hydrateGuestWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
