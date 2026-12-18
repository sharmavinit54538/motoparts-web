import { HealthCheckStatus } from '@/types/api'
import { baseApi } from './baseApi'

/**
 * Health check endpoints (3 operations):
 * - GET /health
 * - GET /health/live
 * - GET /health/ready
 */
export const healthApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getHealthFull: build.query<HealthCheckStatus, void>({
      query: () => '/health',
      providesTags: ['Health'],
    }),
    getHealthLive: build.query<HealthCheckStatus, void>({
      query: () => '/health/live',
      providesTags: ['Health'],
    }),
    getHealthReady: build.query<HealthCheckStatus, void>({
      query: () => '/health/ready',
      providesTags: ['Health'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetHealthFullQuery,
  useLazyGetHealthFullQuery,
  useGetHealthLiveQuery,
  useGetHealthReadyQuery,
} = healthApi
