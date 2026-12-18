import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { apiRequest, hasStoredCartOrAuth } from '@/lib/api/httpClient'
import { mapCart } from '@/lib/api/mappers'
import { CartItem, Product } from '@/types'
import { BackendCart } from '@/types/api'

export interface CartTotals {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  itemCount: number
}

export interface CartState {
  items: CartItem[]
  savedForLater: Product[]
  couponCode: string | null
  freeShippingThreshold: number
  totals: CartTotals
  isDrawerOpen: boolean
  loading: boolean
  error: string | null
}

const EMPTY_TOTALS: CartTotals = {
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
}

const initialState: CartState = {
  items: [],
  savedForLater: [],
  couponCode: null,
  freeShippingThreshold: 1999,
  totals: EMPTY_TOTALS,
  isDrawerOpen: false,
  loading: false,
  error: null,
}

export function calculateCartTotals(
  items: CartItem[],
  _couponCode?: string | null,
  serverTotals?: CartTotals
): CartTotals {
  if (serverTotals && (items.length === 0 || serverTotals.itemCount > 0)) return serverTotals
  const safeItems = Array.isArray(items) ? items : []
  const subtotal = safeItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const itemCount = safeItems.reduce((sum, i) => sum + i.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= 1999 ? 0 : 99
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + shipping + tax
  return { subtotal, discount: 0, shipping, tax, total, itemCount }
}

export const fetchCartThunk = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  if (!hasStoredCartOrAuth()) {
    return {
      items: [] as CartItem[],
      savedForLater: [] as Product[],
      couponCode: null as string | null,
      totals: EMPTY_TOTALS,
    }
  }
  const res = await apiRequest<BackendCart>('/api/v1/cart')
  if (!res.ok || !res.data) return rejectWithValue(res.message)
  return mapCart(res.data)
})

export const addToCartThunk = createAsyncThunk(
  'cart/addItem',
  async (
    payload: {
      productId: string
      quantity?: number
      selectedVariant?: string
      openDrawer?: boolean
    },
    { rejectWithValue }
  ) => {
    const res = await apiRequest<BackendCart>('/api/v1/cart/items', {
      method: 'POST',
      body: JSON.stringify({
        product_id: payload.productId,
        quantity: payload.quantity ?? 1,
        selected_variant: payload.selectedVariant ?? null,
      }),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return { cart: mapCart(res.data), openDrawer: payload.openDrawer ?? true }
  }
)

export const updateCartItemQtyThunk = createAsyncThunk(
  'cart/updateQty',
  async (payload: { productId: string; quantity: number }, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>(
      `/api/v1/cart/items/${encodeURIComponent(payload.productId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ quantity: payload.quantity }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapCart(res.data)
  }
)

export const removeCartItemThunk = createAsyncThunk(
  'cart/removeItem',
  async (productId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>(
      `/api/v1/cart/items/${encodeURIComponent(productId)}`,
      { method: 'DELETE' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapCart(res.data)
  }
)

export const saveForLaterThunk = createAsyncThunk(
  'cart/saveForLater',
  async (productId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>(
      `/api/v1/cart/items/${encodeURIComponent(productId)}/save-for-later`,
      { method: 'POST' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapCart(res.data)
  }
)

export const moveSavedToCartThunk = createAsyncThunk(
  'cart/moveSavedToCart',
  async (productId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>(
      `/api/v1/cart/saved-for-later/${encodeURIComponent(productId)}/move-to-cart`,
      { method: 'POST' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapCart(res.data)
  }
)

export const applyCartCouponThunk = createAsyncThunk(
  'cart/applyCoupon',
  async (code: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>('/api/v1/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code: code.trim() }),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return { cart: mapCart(res.data), message: res.message }
  }
)

export const removeCartCouponThunk = createAsyncThunk(
  'cart/removeCoupon',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendCart>('/api/v1/cart/coupon', { method: 'DELETE' })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapCart(res.data)
  }
)

export const clearCartThunk = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  const res = await apiRequest<BackendCart>('/api/v1/cart', { method: 'DELETE' })
  if (!res.ok || !res.data) return rejectWithValue(res.message)
  return mapCart(res.data)
})

const applyMappedCart = (state: CartState, cart: ReturnType<typeof mapCart>) => {
  state.items = cart.items
  state.savedForLater = cart.savedForLater
  state.couponCode = cart.couponCode
  state.totals = cart.totals
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setDrawerOpen(state, action: PayloadAction<boolean>) {
      state.isDrawerOpen = action.payload
    },
    setFreeShippingThreshold(state, action: PayloadAction<number>) {
      state.freeShippingThreshold = action.payload
    },
    resetCartLocal(state) {
      state.items = []
      state.savedForLater = []
      state.couponCode = null
      state.totals = EMPTY_TOTALS
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCartThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCartThunk.fulfilled, (state, action) => {
        state.loading = false
        applyMappedCart(state, action.payload)
      })
      .addCase(fetchCartThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || null
      })
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload.cart)
        if (action.payload.openDrawer) state.isDrawerOpen = true
      })
      .addCase(updateCartItemQtyThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
      })
      .addCase(removeCartItemThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
      })
      .addCase(saveForLaterThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
      })
      .addCase(moveSavedToCartThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
        state.isDrawerOpen = true
      })
      .addCase(applyCartCouponThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload.cart)
      })
      .addCase(removeCartCouponThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
      })
      .addCase(clearCartThunk.fulfilled, (state, action) => {
        applyMappedCart(state, action.payload)
      })
  },
})

export const { setDrawerOpen, setFreeShippingThreshold, resetCartLocal } = cartSlice.actions
export default cartSlice.reducer
