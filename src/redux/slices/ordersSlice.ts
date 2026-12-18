import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { apiRequest } from '@/lib/api/httpClient'
import { mapOrder, mapReturn } from '@/lib/api/mappers'
import { Order, ReturnRequest } from '@/types'
import {
  BackendOrder,
  BackendOrderTracking,
  BackendPaymentRecord,
  BackendReturn,
  CheckoutCalculateRequest,
  CheckoutCalculationResponse,
  CheckoutValidateRequest,
  CheckoutValidationResponse,
  CreateOrderRequest,
} from '@/types/api'

export interface OrdersState {
  orders: Order[]
  selectedOrder: Order | null
  tracking: BackendOrderTracking | null
  checkoutCalculation: CheckoutCalculationResponse | null
  checkoutValidation: CheckoutValidationResponse | null
  returns: ReturnRequest[]
  paymentHistory: BackendPaymentRecord[]
  loading: boolean
  placingOrder: boolean
  error: string | null
}

const initialState: OrdersState = {
  orders: [],
  selectedOrder: null,
  tracking: null,
  checkoutCalculation: null,
  checkoutValidation: null,
  returns: [],
  paymentHistory: [],
  loading: false,
  placingOrder: false,
  error: null,
}

export const fetchOrdersThunk = createAsyncThunk(
  'orders/fetchAll',
  async (
    params: { page?: number; limit?: number; status?: string; search?: string } | undefined,
    { rejectWithValue }
  ) => {
    const sp = new URLSearchParams()
    if (params?.page) sp.set('page', String(params.page))
    if (params?.limit) sp.set('limit', String(params.limit))
    if (params?.status) sp.set('status', params.status)
    if (params?.search) sp.set('search', params.search)
    const qs = sp.toString() ? `?${sp.toString()}` : ''
    const res = await apiRequest<BackendOrder[]>(`/api/v1/orders${qs}`)
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapOrder)
  }
)

export const fetchOrderDetailThunk = createAsyncThunk(
  'orders/fetchDetail',
  async (orderId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendOrder>(`/api/v1/orders/${encodeURIComponent(orderId)}`)
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapOrder(res.data)
  }
)

export const calculateCheckoutThunk = createAsyncThunk(
  'orders/calculateCheckout',
  async (payload: CheckoutCalculateRequest, { rejectWithValue }) => {
    const res = await apiRequest<CheckoutCalculationResponse>('/api/v1/checkout/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const validateCheckoutThunk = createAsyncThunk(
  'orders/validateCheckout',
  async (payload: CheckoutValidateRequest, { rejectWithValue }) => {
    const res = await apiRequest<CheckoutValidationResponse>('/api/v1/checkout/validate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const placeOrderThunk = createAsyncThunk(
  'orders/placeOrder',
  async (payload: CreateOrderRequest, { rejectWithValue }) => {
    const { idempotency_key, ...body } = payload
    const idemKey =
      idempotency_key ||
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `idem_${crypto.randomUUID()}`
        : `idem_${Date.now()}_${Math.random().toString(36).slice(2)}`)
    const res = await apiRequest<BackendOrder>('/api/v1/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': idemKey },
      body: JSON.stringify(body),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapOrder(res.data)
  }
)

export const cancelOrderThunk = createAsyncThunk(
  'orders/cancelOrder',
  async (
    { orderId, reason, reason_detail }: { orderId: string; reason: string; reason_detail?: string },
    { rejectWithValue }
  ) => {
    const res = await apiRequest<BackendOrder>(
      `/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason, reason_detail }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return mapOrder(res.data)
  }
)

export const fetchOrderTrackingThunk = createAsyncThunk(
  'orders/fetchTracking',
  async (orderId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendOrderTracking>(
      `/api/v1/orders/${encodeURIComponent(orderId)}/tracking`
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const downloadInvoiceThunk = createAsyncThunk(
  'orders/downloadInvoice',
  async (
    { orderId, filename }: { orderId: string; filename?: string },
    { rejectWithValue }
  ) => {
    const res = await apiRequest(`/api/v1/orders/${encodeURIComponent(orderId)}/invoice`, {
      rawResponse: true,
    })
    if (!res.ok || !res.raw) return rejectWithValue(res.message)
    const blob = await res.raw.blob()
    if (typeof window !== 'undefined') {
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename || `MOTOPARTS-Invoice-${orderId}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    }
    return true
  }
)

export const fetchReturnsThunk = createAsyncThunk('orders/fetchReturns', async (_, { rejectWithValue }) => {
  const res = await apiRequest<BackendReturn[]>('/api/v1/returns')
  if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
  return res.data.map(mapReturn)
})

export const createReturnRequestThunk = createAsyncThunk(
  'orders/createReturn',
  async (
    payload: {
      order_id: string
      items: Array<{ order_item_id: string; quantity?: number; reason: string; reason_detail?: string }>
      images?: string[]
      preferred_pickup_date?: string
    },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendReturn>('/api/v1/returns', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchOrdersThunk(undefined))
    return mapReturn(res.data)
  }
)

export const fetchPaymentHistoryThunk = createAsyncThunk(
  'orders/fetchPaymentHistory',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendPaymentRecord[]>('/api/v1/payments/history')
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const initiateCodPaymentThunk = createAsyncThunk(
  'orders/initiateCod',
  async (orderId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendPaymentRecord>('/api/v1/payments/cod/initiate', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId }),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    addPlacedOrder(state, action: PayloadAction<Order>) {
      state.orders = [action.payload, ...state.orders.filter((o) => o.id !== action.payload.id)]
    },
    clearOrdersState(state) {
      state.orders = []
      state.selectedOrder = null
      state.returns = []
      state.paymentHistory = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrdersThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOrdersThunk.fulfilled, (state, action) => {
        state.loading = false
        state.orders = action.payload
      })
      .addCase(fetchOrdersThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || null
      })
      .addCase(fetchOrderDetailThunk.fulfilled, (state, action) => {
        state.selectedOrder = action.payload
      })
      .addCase(calculateCheckoutThunk.fulfilled, (state, action) => {
        state.checkoutCalculation = action.payload
      })
      .addCase(validateCheckoutThunk.fulfilled, (state, action) => {
        state.checkoutValidation = action.payload
      })
      .addCase(placeOrderThunk.pending, (state) => {
        state.placingOrder = true
        state.error = null
      })
      .addCase(placeOrderThunk.fulfilled, (state, action) => {
        state.placingOrder = false
        state.orders = [action.payload, ...state.orders.filter((o) => o.id !== action.payload.id)]
      })
      .addCase(placeOrderThunk.rejected, (state, action) => {
        state.placingOrder = false
        state.error = (action.payload as string) || 'Failed to place order'
      })
      .addCase(cancelOrderThunk.fulfilled, (state, action) => {
        state.selectedOrder = action.payload
        state.orders = state.orders.map((o) => (o.id === action.payload.id ? action.payload : o))
      })
      .addCase(fetchOrderTrackingThunk.fulfilled, (state, action) => {
        state.tracking = action.payload
      })
      .addCase(fetchReturnsThunk.fulfilled, (state, action) => {
        state.returns = action.payload
      })
      .addCase(createReturnRequestThunk.fulfilled, (state, action) => {
        state.returns = [action.payload, ...state.returns]
      })
      .addCase(fetchPaymentHistoryThunk.fulfilled, (state, action) => {
        state.paymentHistory = action.payload
      })
  },
})

export const { addPlacedOrder, clearOrdersState } = ordersSlice.actions
export default ordersSlice.reducer
