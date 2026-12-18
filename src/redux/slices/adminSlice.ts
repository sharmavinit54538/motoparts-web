import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest } from '@/lib/api/httpClient'
import { DEFAULT_STORE_SETTINGS, mapPublicSettings } from '@/lib/api/mappers'
import { StoreSettings } from '@/types'
import { AdminDashboardResponse } from '@/types/api'

export interface AdminState {
  dashboard: AdminDashboardResponse | null
  settings: StoreSettings
  rawSettings: Record<string, unknown>
  salesReport: Array<{ month: string; revenue: number; orders: number }>
  ordersReport: Array<{ status: string; count: number; total_amount: number }>
  financialReport: Record<string, unknown> | null
  inventoryReport: Record<string, unknown> | null
  auditLogs: Array<Record<string, unknown>>
  loading: boolean
  saving: boolean
  error: string | null
}

const initialState: AdminState = {
  dashboard: null,
  settings: DEFAULT_STORE_SETTINGS,
  rawSettings: {},
  salesReport: [],
  ordersReport: [],
  financialReport: null,
  inventoryReport: null,
  auditLogs: [],
  loading: false,
  saving: false,
  error: null,
}

export const fetchAdminDashboardThunk = createAsyncThunk(
  'admin/fetchDashboard',
  async (period: string | undefined, { rejectWithValue }) => {
    const qs = period ? `?period=${encodeURIComponent(period)}` : ''
    const res = await apiRequest<AdminDashboardResponse>(`/api/v1/admin/dashboard${qs}`)
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const fetchAdminSettingsThunk = createAsyncThunk(
  'admin/fetchSettings',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<Record<string, unknown>>('/api/v1/admin/settings')
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return { raw: res.data, mapped: mapPublicSettings(res.data) }
  }
)

export const updateAdminSettingsThunk = createAsyncThunk(
  'admin/updateSettings',
  async (settings: Record<string, unknown>, { rejectWithValue }) => {
    const res = await apiRequest<Record<string, unknown>>('/api/v1/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify({ settings }),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return { raw: res.data, mapped: mapPublicSettings(res.data) }
  }
)

export const fetchAdminReportsThunk = createAsyncThunk(
  'admin/fetchReports',
  async () => {
    const [sales, orders, financial, inventory] = await Promise.all([
      apiRequest<Array<{ month: string; revenue: number; orders: number }>>('/api/v1/admin/reports/sales'),
      apiRequest<Array<{ status: string; count: number; total_amount: number }>>('/api/v1/admin/reports/orders'),
      apiRequest<Record<string, unknown>>('/api/v1/admin/reports/financial'),
      apiRequest<Record<string, unknown>>('/api/v1/admin/reports/inventory'),
    ])
    return {
      sales: sales.ok && Array.isArray(sales.data) ? sales.data : [],
      orders: orders.ok && Array.isArray(orders.data) ? orders.data : [],
      financial: financial.ok ? financial.data : null,
      inventory: inventory.ok ? inventory.data : null,
    }
  }
)

export const fetchAdminAuditLogsThunk = createAsyncThunk(
  'admin/fetchAuditLogs',
  async (params: { page?: number; limit?: number } | undefined, { rejectWithValue }) => {
    const qs = params ? `?page=${params.page || 1}&limit=${params.limit || 50}` : ''
    const res = await apiRequest<Array<Record<string, unknown>>>(`/api/v1/admin/audit-logs${qs}`)
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data
  }
)

export const adminExportProductsCsvThunk = createAsyncThunk(
  'admin/exportProductsCsv',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest('/api/v1/admin/products/export', { rawResponse: true })
    if (!res.ok || !res.raw) return rejectWithValue(res.message)
    const blob = await res.raw.blob()
    if (typeof window !== 'undefined') {
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'motoparts-products.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    }
    return true
  }
)

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboardThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchAdminDashboardThunk.fulfilled, (state, action) => {
        state.loading = false
        state.dashboard = action.payload
      })
      .addCase(fetchAdminDashboardThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || null
      })
      .addCase(fetchAdminSettingsThunk.fulfilled, (state, action) => {
        state.rawSettings = action.payload.raw
        state.settings = action.payload.mapped
      })
      .addCase(updateAdminSettingsThunk.pending, (state) => {
        state.saving = true
      })
      .addCase(updateAdminSettingsThunk.fulfilled, (state, action) => {
        state.saving = false
        state.rawSettings = action.payload.raw
        state.settings = action.payload.mapped
      })
      .addCase(updateAdminSettingsThunk.rejected, (state) => {
        state.saving = false
      })
      .addCase(fetchAdminReportsThunk.fulfilled, (state, action) => {
        state.salesReport = action.payload.sales
        state.ordersReport = action.payload.orders
        state.financialReport = action.payload.financial
        state.inventoryReport = action.payload.inventory
      })
      .addCase(fetchAdminAuditLogsThunk.fulfilled, (state, action) => {
        state.auditLogs = action.payload
      })
  },
})

export default adminSlice.reducer
