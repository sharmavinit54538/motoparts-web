import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest } from '@/lib/api/httpClient'
import { BackendCashSettlement, BackendDeliveryAssignment } from '@/types/api'

export interface DeliveryState {
  assignedOrders: BackendDeliveryAssignment[]
  history: BackendDeliveryAssignment[]
  selectedOrder: BackendDeliveryAssignment | null
  settlements: BackendCashSettlement[]
  loading: boolean
  submitting: boolean
  error: string | null
}

const initialState: DeliveryState = {
  assignedOrders: [],
  history: [],
  selectedOrder: null,
  settlements: [],
  loading: false,
  submitting: false,
  error: null,
}

export const fetchAssignedOrdersThunk = createAsyncThunk(
  'delivery/fetchAssignedOrders',
  async (params: { status?: string; page?: number; limit?: number } | undefined, { rejectWithValue }) => {
    const sp = new URLSearchParams()
    if (params?.status) sp.set('status', params.status)
    if (params?.page) sp.set('page', String(params.page))
    if (params?.limit) sp.set('limit', String(params.limit))
    const qs = sp.toString() ? `?${sp.toString()}` : ''
    const res = await apiRequest<BackendDeliveryAssignment[]>(`/api/v1/delivery/assigned-orders${qs}`)
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const fetchDeliveryHistoryThunk = createAsyncThunk(
  'delivery/fetchHistory',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendDeliveryAssignment[]>('/api/v1/delivery/history')
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const fetchDeliveryOrderDetailThunk = createAsyncThunk(
  'delivery/fetchOrderDetail',
  async (orderId: string, { rejectWithValue }) => {
    const res = await apiRequest<BackendDeliveryAssignment>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}`
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const confirmPickupThunk = createAsyncThunk(
  'delivery/confirmPickup',
  async (
    { orderId, notes, warehouse_id }: { orderId: string; notes?: string; warehouse_id?: string },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendDeliveryAssignment>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/pickup`,
      {
        method: 'POST',
        body: JSON.stringify({ notes, warehouse_id }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchAssignedOrdersThunk(undefined))
    return res.data
  }
)

export const markOutForDeliveryThunk = createAsyncThunk(
  'delivery/outForDelivery',
  async (orderId: string, { dispatch, rejectWithValue }) => {
    const res = await apiRequest<{ order_id: string; order_number: string; status: string; otp_dispatched: boolean }>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/out-for-delivery`,
      { method: 'POST' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchAssignedOrdersThunk(undefined))
    return res.data
  }
)

export const completeDeliveryThunk = createAsyncThunk(
  'delivery/complete',
  async (
    {
      orderId,
      otp,
      cod_collected,
      collected_amount,
      proof_images,
      notes,
    }: {
      orderId: string
      otp: string
      cod_collected?: boolean
      collected_amount?: number
      proof_images?: string[]
      notes?: string
    },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendDeliveryAssignment>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/deliver`,
      {
        method: 'POST',
        body: JSON.stringify({ otp, cod_collected, collected_amount, proof_images, notes }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await Promise.all([dispatch(fetchAssignedOrdersThunk(undefined)), dispatch(fetchDeliveryHistoryThunk())])
    return res.data
  }
)

export const reportFailedDeliveryThunk = createAsyncThunk(
  'delivery/reportFailed',
  async (
    {
      orderId,
      reason,
      reason_detail,
      reschedule_requested,
      preferred_date,
    }: {
      orderId: string
      reason: string
      reason_detail?: string
      reschedule_requested?: boolean
      preferred_date?: string
    },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendDeliveryAssignment>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/failed`,
      {
        method: 'POST',
        body: JSON.stringify({ reason, reason_detail, reschedule_requested, preferred_date }),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await Promise.all([dispatch(fetchAssignedOrdersThunk(undefined)), dispatch(fetchDeliveryHistoryThunk())])
    return res.data
  }
)

export const uploadDeliveryProofThunk = createAsyncThunk(
  'delivery/uploadProof',
  async (
    { orderId, file, proof_type = 'photo' }: { orderId: string; file: File; proof_type?: string },
    { rejectWithValue }
  ) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('proof_type', proof_type)
    const res = await apiRequest<{ id: string; url: string; proof_type: string }>(
      `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/proof`,
      { method: 'POST', body: formData }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const confirmCodCollectionThunk = createAsyncThunk(
  'delivery/confirmCod',
  async (
    { orderId, collected_amount, notes }: { orderId: string; collected_amount: number; notes?: string },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest(`/api/v1/payments/${encodeURIComponent(orderId)}/cod/confirm`, {
      method: 'POST',
      body: JSON.stringify({ collected_amount, notes }),
    })
    if (!res.ok) return rejectWithValue(res.message)
    await dispatch(fetchAssignedOrdersThunk(undefined))
    return res.data
  }
)

export const fetchSettlementsThunk = createAsyncThunk(
  'delivery/fetchSettlements',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendCashSettlement[]>('/api/v1/delivery/settlements')
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

const deliverySlice = createSlice({
  name: 'delivery',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignedOrdersThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchAssignedOrdersThunk.fulfilled, (state, action) => {
        state.loading = false
        state.assignedOrders = action.payload
      })
      .addCase(fetchAssignedOrdersThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || null
      })
      .addCase(fetchDeliveryHistoryThunk.fulfilled, (state, action) => {
        state.history = action.payload
      })
      .addCase(fetchDeliveryOrderDetailThunk.fulfilled, (state, action) => {
        state.selectedOrder = action.payload
      })
      .addCase(fetchSettlementsThunk.fulfilled, (state, action) => {
        state.settlements = action.payload
      })
  },
})

export default deliverySlice.reducer
