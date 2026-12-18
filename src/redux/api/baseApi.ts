import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react'
import { API_ORIGIN } from '@/lib/api/config'
import {
  getOrCreateCartSessionId,
  readStoredAuth,
  refreshAuthTokensSingleFlight,
} from '@/lib/api/httpClient'
import { ApiResponse, PaginationMeta } from '@/types/api'

export const API_TAG_TYPES = [
  'Health',
  'Auth',
  'Sessions',
  'Profile',
  'Addresses',
  'BikeBrands',
  'Garage',
  'Catalog',
  'Products',
  'Product',
  'ProductImages',
  'Categories',
  'Brands',
  'Cart',
  'Wishlist',
  'Orders',
  'Order',
  'Payments',
  'DeliveryOrders',
  'DeliveryHistory',
  'DeliverySettlements',
  'Returns',
  'Reviews',
  'Notifications',
  'Storefront',
  'AdminDashboard',
  'AdminProducts',
  'AdminCategories',
  'AdminBrands',
  'AdminBikes',
  'AdminCompatibility',
  'AdminInventory',
  'AdminOrders',
  'AdminCustomers',
  'AdminDelivery',
  'AdminReturns',
  'AdminReviews',
  'AdminCoupons',
  'AdminBanners',
  'AdminContent',
  'AdminInquiries',
  'AdminShipping',
  'AdminPostcodes',
  'AdminWarehouses',
  'AdminSuppliers',
  'AdminRoles',
  'AdminSettings',
  'AdminReports',
  'AdminAuditLogs',
] as const

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_ORIGIN,
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth?: { accessToken?: string | null } } | undefined
    const token = state?.auth?.accessToken || readStoredAuth()?.accessToken
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    const sessionId = getOrCreateCartSessionId()
    if (sessionId && !headers.has('X-Session-Id')) {
      headers.set('X-Session-Id', sessionId)
    }
    return headers
  },
})

const NO_REFRESH_PATHS = [
  '/api/v1/auth/refresh',
  '/api/v1/auth/admin/login',
  '/api/v1/auth/delivery/login',
  '/api/v1/auth/verify-otp',
  '/api/v1/auth/send-otp',
  '/api/v1/auth/resend-otp',
]

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions)

  if (result.error && result.error.status === 401) {
    const url = typeof args === 'string' ? args : args.url
    const shouldSkip = NO_REFRESH_PATHS.some((p) => url.includes(p))
    if (!shouldSkip) {
      const refreshed = await refreshAuthTokensSingleFlight()
      if (refreshed?.accessToken) {
        api.dispatch({
          type: 'auth/setSessionTokens',
          payload: {
            accessToken: refreshed.accessToken,
            refreshToken: refreshed.refreshToken,
            expiresAt: refreshed.expiresAt,
          },
        })
        result = await rawBaseQuery(args, api, extraOptions)
      } else {
        api.dispatch({ type: 'auth/clearAuth' })
      }
    }
  }

  return result
}

export function unwrapEnvelope<T>(response: ApiResponse<T> | T): T {
  if (response && typeof response === 'object' && 'data' in response && 'success' in response) {
    return (response as ApiResponse<T>).data
  }
  return response as T
}

export function unwrapPaginatedEnvelope<T>(
  response: ApiResponse<T[]>
): { items: T[]; meta: PaginationMeta | null; message: string } {
  return {
    items: Array.isArray(response?.data) ? response.data : [],
    meta: response?.meta ?? null,
    message: response?.message || '',
  }
}

export function buildQueryString(params?: Record<string, unknown>): string {
  if (!params) return ''
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v))
    }
  }
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export const baseApi = createApi({
  reducerPath: 'motopartsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: API_TAG_TYPES,
  endpoints: () => ({}),
})
