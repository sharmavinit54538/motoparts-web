import {
  ApiResponse,
  BackendCashSettlement,
  BackendDeliveryAssignment,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Delivery Partner endpoints (9 operations):
 * - GET /api/v1/delivery/assigned-orders
 * - GET /api/v1/delivery/history
 * - GET /api/v1/delivery/orders/{order_id}
 * - POST /api/v1/delivery/orders/{order_id}/pickup
 * - POST /api/v1/delivery/orders/{order_id}/out-for-delivery
 * - POST /api/v1/delivery/orders/{order_id}/deliver
 * - POST /api/v1/delivery/orders/{order_id}/failed
 * - POST /api/v1/delivery/orders/{order_id}/proof
 * - GET /api/v1/delivery/settlements
 */
export const deliveryApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listAssignedOrders: build.query<
      { items: BackendDeliveryAssignment[]; meta: PaginationMeta | null },
      { status?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/delivery/assigned-orders${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendDeliveryAssignment[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['DeliveryOrders'],
    }),
    getDeliveryHistory: build.query<
      { items: BackendDeliveryAssignment[]; meta: PaginationMeta | null },
      { page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/delivery/history${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendDeliveryAssignment[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['DeliveryHistory'],
    }),
    getDeliveryOrderDetail: build.query<BackendDeliveryAssignment, string>({
      query: (orderId) => `/api/v1/delivery/orders/${encodeURIComponent(orderId)}`,
      transformResponse: unwrapEnvelope<BackendDeliveryAssignment>,
      providesTags: (_res, _err, id) => [{ type: 'DeliveryOrders', id }],
    }),
    confirmDeliveryPickup: build.mutation<
      BackendDeliveryAssignment,
      { orderId: string; picked_up_at?: string; warehouse_id?: string; notes?: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/pickup`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendDeliveryAssignment>,
      invalidatesTags: ['DeliveryOrders', 'Orders'],
    }),
    markOutForDelivery: build.mutation<
      { order_id: string; order_number: string; status: string; otp_dispatched: boolean },
      string
    >({
      query: (orderId) => ({
        url: `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/out-for-delivery`,
        method: 'POST',
      }),
      transformResponse: unwrapEnvelope<{
        order_id: string
        order_number: string
        status: string
        otp_dispatched: boolean
      }>,
      invalidatesTags: ['DeliveryOrders', 'Orders', 'Notifications'],
    }),
    completeDelivery: build.mutation<
      BackendDeliveryAssignment,
      {
        orderId: string
        otp: string
        delivered_at?: string
        proof_images?: string[]
        customer_signature?: string
        cod_collected?: boolean
        collected_amount?: number
        notes?: string
      }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/deliver`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendDeliveryAssignment>,
      invalidatesTags: ['DeliveryOrders', 'DeliveryHistory', 'DeliverySettlements', 'Orders', 'Payments'],
    }),
    reportFailedDelivery: build.mutation<
      BackendDeliveryAssignment,
      {
        orderId: string
        reason: string
        reason_detail?: string
        attempted_at?: string
        reschedule_requested?: boolean
        preferred_date?: string
        latitude?: number
        longitude?: number
      }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/failed`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendDeliveryAssignment>,
      invalidatesTags: ['DeliveryOrders', 'DeliveryHistory', 'Orders'],
    }),
    uploadDeliveryProof: build.mutation<
      { id: string; url: string; proof_type: string },
      { orderId: string; file: File; proof_type?: string }
    >({
      query: ({ orderId, file, proof_type = 'photo' }) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('proof_type', proof_type)
        return {
          url: `/api/v1/delivery/orders/${encodeURIComponent(orderId)}/proof`,
          method: 'POST',
          body: formData,
        }
      },
      transformResponse: unwrapEnvelope<{ id: string; url: string; proof_type: string }>,
      invalidatesTags: ['DeliveryOrders'],
    }),
    listCashSettlements: build.query<BackendCashSettlement[], void>({
      query: () => '/api/v1/delivery/settlements',
      transformResponse: unwrapEnvelope<BackendCashSettlement[]>,
      providesTags: ['DeliverySettlements'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useListAssignedOrdersQuery,
  useLazyListAssignedOrdersQuery,
  useGetDeliveryHistoryQuery,
  useGetDeliveryOrderDetailQuery,
  useConfirmDeliveryPickupMutation,
  useMarkOutForDeliveryMutation,
  useCompleteDeliveryMutation,
  useReportFailedDeliveryMutation,
  useUploadDeliveryProofMutation,
  useListCashSettlementsQuery,
} = deliveryApi
