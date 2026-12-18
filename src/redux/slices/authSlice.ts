import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import { apiRequest, readStoredAuth, toStoredAuthFromBundle, writeStoredAuth } from '@/lib/api/httpClient'
import { mapAddress, mapUser } from '@/lib/api/mappers'
import { Address, UserProfile } from '@/types'
import {
  AddressCreateRequest,
  AddressUpdateRequest,
  AuthSessionItem,
  AuthTokenBundle,
  BackendAddress,
  BackendCustomerProfile,
  BackendUser,
  BackendUserRole,
  ChangePasswordRequest,
  CustomerProfileUpdateRequest,
  OTPChallengeResponse,
  ServiceabilityCheckResponse,
} from '@/types/api'

export interface OTPChallengeState {
  email: string
  challengeId: string
  expiresInSeconds: number
  resendAfterSeconds: number
  devOtp?: string
}

export interface AuthState {
  user: UserProfile | null
  accessToken: string | null
  refreshToken: string | null
  expiresAt: number | null
  isLoaded: boolean
  loading: boolean
  error: string | null
  otpChallenge: OTPChallengeState | null
  sessions: AuthSessionItem[]
  addresses: Address[]
  profileStats: {
    totalOrders: number
    totalSpent: number
    referralCode: string | null
  }
  serviceability: ServiceabilityCheckResponse | null
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: null,
  isLoaded: false,
  loading: false,
  error: null,
  otpChallenge: null,
  sessions: [],
  addresses: [],
  profileStats: {
    totalOrders: 0,
    totalSpent: 0,
    referralCode: null,
  },
  serviceability: null,
}

export const hydrateAuthThunk = createAsyncThunk('auth/hydrate', async () => {
  const stored = readStoredAuth()
  if (!stored?.accessToken && !stored?.refreshToken) {
    return {
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      addresses: [] as Address[],
      profileStats: { totalOrders: 0, totalSpent: 0, referralCode: null as string | null },
    }
  }

  const meRes = await apiRequest<BackendUser>('/api/v1/auth/me')
  if (!meRes.ok || !meRes.data) {
    writeStoredAuth(null)
    return {
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      addresses: [] as Address[],
      profileStats: { totalOrders: 0, totalSpent: 0, referralCode: null as string | null },
    }
  }

  const latestStored = readStoredAuth() || stored
  const user = mapUser(meRes.data)
  writeStoredAuth({
    accessToken: latestStored.accessToken,
    refreshToken: latestStored.refreshToken,
    expiresAt: latestStored.expiresAt,
    user,
  })

  let addresses: Address[] = []
  let profileStats = { totalOrders: 0, totalSpent: 0, referralCode: null as string | null }

  if (user.role === 'customer') {
    const [addrRes, profRes] = await Promise.all([
      apiRequest<BackendAddress[]>('/api/v1/customers/me/addresses'),
      apiRequest<BackendCustomerProfile>('/api/v1/customers/me'),
    ])
    if (addrRes.ok && Array.isArray(addrRes.data)) {
      addresses = addrRes.data.map(mapAddress)
    }
    if (profRes.ok && profRes.data) {
      profileStats = {
        totalOrders: Number(profRes.data.total_orders ?? 0),
        totalSpent: Number(profRes.data.total_spent ?? 0),
        referralCode: profRes.data.referral_code ?? null,
      }
    }
  }

  return {
    user,
    accessToken: latestStored.accessToken,
    refreshToken: latestStored.refreshToken,
    expiresAt: latestStored.expiresAt,
    addresses,
    profileStats,
  }
})

export const sendOtpThunk = createAsyncThunk(
  'auth/sendOtp',
  async (email: string, { rejectWithValue }) => {
    const res = await apiRequest<OTPChallengeResponse>('/api/v1/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuth: true,
    })
    if (!res.ok || !res.data) {
      return rejectWithValue(res.message)
    }
    return { email, ...res.data }
  }
)

export const resendOtpThunk = createAsyncThunk(
  'auth/resendOtp',
  async (payload: { email: string; challenge_id: string }, { rejectWithValue }) => {
    const res = await apiRequest<OTPChallengeResponse>('/api/v1/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    })
    if (!res.ok || !res.data) {
      return rejectWithValue(res.message)
    }
    return { email: payload.email, ...res.data }
  }
)

export const verifyOtpThunk = createAsyncThunk(
  'auth/verifyOtp',
  async (
    payload: { email: string; otp: string; challenge_id: string },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<AuthTokenBundle>('/api/v1/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    })
    if (!res.ok || !res.data) {
      return rejectWithValue(res.message)
    }
    const stored = toStoredAuthFromBundle(res.data)
    writeStoredAuth(stored)
    await dispatch(fetchAddressesThunk())
    return {
      stored,
      isNewCustomer: Boolean(res.data.is_new_customer),
    }
  }
)

export const adminLoginThunk = createAsyncThunk(
  'auth/adminLogin',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    const res = await apiRequest<AuthTokenBundle>('/api/v1/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    })
    if (!res.ok || !res.data) {
      return rejectWithValue(res.message)
    }
    const stored = toStoredAuthFromBundle(res.data)
    writeStoredAuth(stored)
    return stored
  }
)

export const deliveryLoginThunk = createAsyncThunk(
  'auth/deliveryLogin',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    const res = await apiRequest<AuthTokenBundle>('/api/v1/auth/delivery/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    })
    if (!res.ok || !res.data) {
      return rejectWithValue(res.message)
    }
    const stored = toStoredAuthFromBundle(res.data)
    writeStoredAuth(stored)
    return stored
  }
)

export const logoutThunk = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const state = getState() as { auth: AuthState }
  const refreshToken = state.auth.refreshToken || readStoredAuth()?.refreshToken
  await apiRequest('/api/v1/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: refreshToken || null }),
  }).catch(() => undefined)
  writeStoredAuth(null)
})

export const logoutAllThunk = createAsyncThunk('auth/logoutAll', async () => {
  await apiRequest('/api/v1/auth/logout-all', { method: 'POST' }).catch(() => undefined)
  writeStoredAuth(null)
})

export const fetchSessionsThunk = createAsyncThunk(
  'auth/fetchSessions',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<AuthSessionItem[]>('/api/v1/auth/sessions')
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

export const revokeSessionThunk = createAsyncThunk(
  'auth/revokeSession',
  async (sessionId: string, { rejectWithValue }) => {
    const res = await apiRequest(`/api/v1/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    })
    if (!res.ok) return rejectWithValue(res.message)
    return sessionId
  }
)

export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (payload: { email: string; role?: BackendUserRole }, { rejectWithValue }) => {
    const res = await apiRequest('/api/v1/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: payload.email, role: payload.role || 'admin' }),
      skipAuth: true,
    })
    if (!res.ok) return rejectWithValue(res.message)
    return res.message
  }
)

export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (
    payload: { token: string; password: string; confirm_password: string },
    { rejectWithValue }
  ) => {
    const res = await apiRequest('/api/v1/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    })
    if (!res.ok) return rejectWithValue(res.message)
    return res.message
  }
)

export const changePasswordThunk = createAsyncThunk(
  'auth/changePassword',
  async (payload: ChangePasswordRequest, { rejectWithValue }) => {
    const res = await apiRequest('/api/v1/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
    if (!res.ok) return rejectWithValue(res.message)
    return res.message
  }
)

export const updateCustomerProfileThunk = createAsyncThunk(
  'auth/updateCustomerProfile',
  async (payload: CustomerProfileUpdateRequest, { rejectWithValue }) => {
    const res = await apiRequest<BackendUser>('/api/v1/customers/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    const user = mapUser(res.data)
    const current = readStoredAuth()
    if (current) {
      writeStoredAuth({ ...current, user })
    }
    return user
  }
)

export const fetchAddressesThunk = createAsyncThunk(
  'auth/fetchAddresses',
  async (_, { rejectWithValue }) => {
    const res = await apiRequest<BackendAddress[]>('/api/v1/customers/me/addresses')
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data.map(mapAddress)
  }
)

export const addAddressThunk = createAsyncThunk(
  'auth/addAddress',
  async (payload: AddressCreateRequest, { dispatch, rejectWithValue }) => {
    const res = await apiRequest<BackendAddress>('/api/v1/customers/me/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    const created = mapAddress(res.data)
    await dispatch(fetchAddressesThunk())
    return created
  }
)

export const updateAddressThunk = createAsyncThunk(
  'auth/updateAddress',
  async (
    { addressId, data }: { addressId: string; data: AddressUpdateRequest },
    { dispatch, rejectWithValue }
  ) => {
    const res = await apiRequest<BackendAddress>(
      `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchAddressesThunk())
    return mapAddress(res.data)
  }
)

export const removeAddressThunk = createAsyncThunk(
  'auth/removeAddress',
  async (addressId: string, { dispatch, rejectWithValue }) => {
    const res = await apiRequest(
      `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`,
      { method: 'DELETE' }
    )
    if (!res.ok) return rejectWithValue(res.message)
    await dispatch(fetchAddressesThunk())
    return addressId
  }
)

export const setDefaultAddressThunk = createAsyncThunk(
  'auth/setDefaultAddress',
  async (addressId: string, { dispatch, rejectWithValue }) => {
    const res = await apiRequest<BackendAddress>(
      `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}/default`,
      { method: 'PATCH' }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    await dispatch(fetchAddressesThunk())
    return mapAddress(res.data)
  }
)

export const validateServiceabilityThunk = createAsyncThunk(
  'auth/validateServiceability',
  async (pincode: string, { rejectWithValue }) => {
    const res = await apiRequest<ServiceabilityCheckResponse>(
      '/api/v1/addresses/validate-serviceability',
      {
        method: 'POST',
        body: JSON.stringify({ pincode }),
        skipAuth: true,
      }
    )
    if (!res.ok || !res.data) return rejectWithValue(res.message)
    return res.data
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    hydrateAuthFromCache(state) {
      const stored = readStoredAuth()
      if (stored) {
        state.user = stored.user
        state.accessToken = stored.accessToken
        state.refreshToken = stored.refreshToken
        state.expiresAt = stored.expiresAt
      }
      state.isLoaded = true
    },
    setSessionTokens(
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string; expiresAt: number }>
    ) {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.expiresAt = action.payload.expiresAt
    },
    clearAuth(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.expiresAt = null
      state.addresses = []
      state.sessions = []
      state.otpChallenge = null
      state.isLoaded = true
      writeStoredAuth(null)
    },
    clearOtpChallenge(state) {
      state.otpChallenge = null
    },
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuthThunk.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.expiresAt = action.payload.expiresAt
        state.addresses = action.payload.addresses
        state.profileStats = action.payload.profileStats
        state.isLoaded = true
      })
      .addCase(hydrateAuthThunk.rejected, (state) => {
        state.isLoaded = true
      })
      .addCase(sendOtpThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendOtpThunk.fulfilled, (state, action) => {
        state.loading = false
        state.otpChallenge = {
          email: action.payload.email,
          challengeId: action.payload.challenge_id,
          expiresInSeconds: action.payload.expires_in_seconds,
          resendAfterSeconds: action.payload.resend_after_seconds,
          devOtp: action.payload.dev_otp,
        }
      })
      .addCase(sendOtpThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'Failed to send OTP'
      })
      .addCase(resendOtpThunk.fulfilled, (state, action) => {
        state.otpChallenge = {
          email: action.payload.email,
          challengeId: action.payload.challenge_id,
          expiresInSeconds: action.payload.expires_in_seconds,
          resendAfterSeconds: action.payload.resend_after_seconds,
          devOtp: action.payload.dev_otp,
        }
      })
      .addCase(verifyOtpThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(verifyOtpThunk.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.stored.user
        state.accessToken = action.payload.stored.accessToken
        state.refreshToken = action.payload.stored.refreshToken
        state.expiresAt = action.payload.stored.expiresAt
        state.otpChallenge = null
        state.isLoaded = true
      })
      .addCase(verifyOtpThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'OTP verification failed'
      })
      .addCase(adminLoginThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(adminLoginThunk.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.expiresAt = action.payload.expiresAt
        state.isLoaded = true
      })
      .addCase(adminLoginThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'Admin sign in failed'
      })
      .addCase(deliveryLoginThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deliveryLoginThunk.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.expiresAt = action.payload.expiresAt
        state.isLoaded = true
      })
      .addCase(deliveryLoginThunk.rejected, (state, action) => {
        state.loading = false
        state.error = (action.payload as string) || 'Delivery sign in failed'
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null
        state.accessToken = null
        state.refreshToken = null
        state.expiresAt = null
        state.addresses = []
        state.sessions = []
        state.otpChallenge = null
      })
      .addCase(logoutAllThunk.fulfilled, (state) => {
        state.user = null
        state.accessToken = null
        state.refreshToken = null
        state.expiresAt = null
        state.addresses = []
        state.sessions = []
        state.otpChallenge = null
      })
      .addCase(fetchSessionsThunk.fulfilled, (state, action) => {
        state.sessions = action.payload
      })
      .addCase(revokeSessionThunk.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter((s) => s.id !== action.payload)
      })
      .addCase(updateCustomerProfileThunk.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addCase(fetchAddressesThunk.fulfilled, (state, action) => {
        state.addresses = action.payload
      })
      .addCase(validateServiceabilityThunk.fulfilled, (state, action) => {
        state.serviceability = action.payload
      })
  },
})

export const {
  hydrateAuthFromCache,
  setSessionTokens,
  clearAuth,
  clearOtpChallenge,
  clearAuthError,
} = authSlice.actions
export default authSlice.reducer
