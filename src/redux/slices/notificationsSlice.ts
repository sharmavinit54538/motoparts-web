import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiRequest } from '@/lib/api/httpClient'
import { mapNotification } from '@/lib/api/mappers'
import { Notification } from '@/types'
import { BackendNotification } from '@/types/api'

export interface NotificationsState {
  items: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
}

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
}

export const fetchNotificationsThunk = createAsyncThunk(
  'notifications/fetch',
  async (params: { page?: number; limit?: number; unread_only?: boolean } | undefined, { rejectWithValue }) => {
    const sp = new URLSearchParams()
    if (params?.page) sp.set('page', String(params.page))
    if (params?.limit) sp.set('limit', String(params.limit))
    if (params?.unread_only) sp.set('unread_only', 'true')
    const qs = sp.toString() ? `?${sp.toString()}` : ''
    const res = await apiRequest<BackendNotification[]>(`/api/v1/notifications${qs}`)
    if (!res.ok || !Array.isArray(res.data)) return rejectWithValue(res.message)
    return res.data.map(mapNotification)
  }
)

export const markNotificationReadThunk = createAsyncThunk(
  'notifications/markRead',
  async (notificationId: string, { rejectWithValue }) => {
    const res = await apiRequest<{ id: string; read: boolean }>(
      `/api/v1/notifications/${encodeURIComponent(notificationId)}/read`,
      { method: 'PATCH' }
    )
    if (!res.ok) return rejectWithValue(res.message)
    return notificationId
  }
)

export const markAllNotificationsReadThunk = createAsyncThunk(
  'notifications/markAllRead',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest('/api/v1/notifications/read-all', { method: 'PATCH' })
    if (!res.ok) return rejectWithValue(res.message)
    return true
  }
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearNotificationsState(state) {
      state.items = []
      state.unreadCount = 0
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationsThunk.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchNotificationsThunk.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.unreadCount = action.payload.filter((n) => !n.read).length
      })
      .addCase(fetchNotificationsThunk.rejected, (state) => {
        state.loading = false
      })
      .addCase(markNotificationReadThunk.fulfilled, (state, action) => {
        state.items = state.items.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        )
        state.unreadCount = state.items.filter((n) => !n.read).length
      })
      .addCase(markAllNotificationsReadThunk.fulfilled, (state) => {
        state.items = state.items.map((n) => ({ ...n, read: true }))
        state.unreadCount = 0
      })
  },
})

export const { clearNotificationsState } = notificationsSlice.actions
export default notificationsSlice.reducer
