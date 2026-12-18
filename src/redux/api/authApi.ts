import {
  ApiResponse,
  AuthSessionItem,
  AuthTokenBundle,
  BackendUser,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LogoutRequest,
  OTPChallengeResponse,
  PasswordLoginRequest,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ResendOTPRequest,
  ResetPasswordRequest,
  SendOTPRequest,
  VerifyOTPRequest,
} from '@/types/api'
import { getOrCreateCartSessionId } from '@/lib/api/httpClient'
import { baseApi, unwrapEnvelope } from './baseApi'

/**
 * Authentication endpoints (14 operations):
 * - POST /api/v1/auth/send-otp
 * - POST /api/v1/auth/verify-otp
 * - POST /api/v1/auth/resend-otp
 * - POST /api/v1/auth/admin/login
 * - POST /api/v1/auth/delivery/login
 * - POST /api/v1/auth/refresh
 * - POST /api/v1/auth/logout
 * - POST /api/v1/auth/logout-all
 * - GET /api/v1/auth/me
 * - GET /api/v1/auth/sessions
 * - DELETE /api/v1/auth/sessions/{session_id}
 * - POST /api/v1/auth/forgot-password
 * - POST /api/v1/auth/reset-password
 * - PATCH /api/v1/auth/change-password
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendOtp: build.mutation<OTPChallengeResponse, SendOTPRequest>({
      query: (body) => ({
        url: '/api/v1/auth/send-otp',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<OTPChallengeResponse>,
    }),
    verifyOtp: build.mutation<AuthTokenBundle, VerifyOTPRequest & { sessionId?: string }>({
      query: ({ sessionId, ...body }) => ({
        url: '/api/v1/auth/verify-otp',
        method: 'POST',
        headers: {
          'X-Session-Id': sessionId || getOrCreateCartSessionId(),
        },
        body,
      }),
      transformResponse: unwrapEnvelope<AuthTokenBundle>,
      invalidatesTags: ['Auth', 'Profile', 'Addresses', 'Cart', 'Garage', 'Wishlist', 'Orders', 'Sessions'],
    }),
    resendOtp: build.mutation<OTPChallengeResponse, ResendOTPRequest>({
      query: (body) => ({
        url: '/api/v1/auth/resend-otp',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<OTPChallengeResponse>,
    }),
    adminLogin: build.mutation<AuthTokenBundle, PasswordLoginRequest>({
      query: (body) => ({
        url: '/api/v1/auth/admin/login',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<AuthTokenBundle>,
      invalidatesTags: ['Auth', 'Sessions', 'AdminDashboard'],
    }),
    deliveryLogin: build.mutation<AuthTokenBundle, PasswordLoginRequest>({
      query: (body) => ({
        url: '/api/v1/auth/delivery/login',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<AuthTokenBundle>,
      invalidatesTags: ['Auth', 'Sessions', 'DeliveryOrders'],
    }),
    refreshToken: build.mutation<RefreshTokenResponse, RefreshTokenRequest>({
      query: (body) => ({
        url: '/api/v1/auth/refresh',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<RefreshTokenResponse>,
    }),
    logout: build.mutation<ApiResponse<null>, LogoutRequest | void>({
      query: (body) => ({
        url: '/api/v1/auth/logout',
        method: 'POST',
        body: body ?? {},
      }),
      invalidatesTags: ['Auth', 'Sessions', 'Profile', 'Addresses', 'Garage', 'Wishlist', 'Orders'],
    }),
    logoutAll: build.mutation<ApiResponse<null>, void>({
      query: () => ({
        url: '/api/v1/auth/logout-all',
        method: 'POST',
      }),
      invalidatesTags: ['Auth', 'Sessions', 'Profile', 'Addresses', 'Garage', 'Wishlist', 'Orders'],
    }),
    getMe: build.query<BackendUser, void>({
      query: () => '/api/v1/auth/me',
      transformResponse: unwrapEnvelope<BackendUser>,
      providesTags: ['Auth'],
    }),
    listSessions: build.query<AuthSessionItem[], void>({
      query: () => '/api/v1/auth/sessions',
      transformResponse: unwrapEnvelope<AuthSessionItem[]>,
      providesTags: ['Sessions'],
    }),
    revokeSession: build.mutation<ApiResponse<null>, string>({
      query: (sessionId) => ({
        url: `/api/v1/auth/sessions/${encodeURIComponent(sessionId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sessions'],
    }),
    forgotPassword: build.mutation<ApiResponse<null>, ForgotPasswordRequest>({
      query: (body) => ({
        url: '/api/v1/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: build.mutation<ApiResponse<null>, ResetPasswordRequest>({
      query: (body) => ({
        url: '/api/v1/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),
    changePassword: build.mutation<ApiResponse<null>, ChangePasswordRequest>({
      query: (body) => ({
        url: '/api/v1/auth/change-password',
        method: 'PATCH',
        body,
      }),
    }),
  }),
  overrideExisting: false,
})

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useAdminLoginMutation,
  useDeliveryLoginMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useListSessionsQuery,
  useLazyListSessionsQuery,
  useRevokeSessionMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
} = authApi
