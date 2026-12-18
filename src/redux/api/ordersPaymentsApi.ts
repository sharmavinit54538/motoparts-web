import {
  ApiResponse,
  BackendOrder,
  BackendOrderTracking,
  BackendPaymentRecord,
  CheckoutCalculateRequest,
  CheckoutCalculationResponse,
  CheckoutValidateRequest,
  CheckoutValidationResponse,
  CreateOrderRequest,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Checkout, Orders & Payments (COD) endpoints (12 operations):
 * - POST /api/v1/checkout/calculate
 * - POST /api/v1/checkout/validate
 * - GET /api/v1/orders
 * - POST /api/v1/orders
 * - GET /api/v1/orders/{order_id}
 * - POST /api/v1/orders/{order_id}/cancel
 * - GET /api/v1/orders/{order_id}/invoice
 * - GET /api/v1/orders/{order_id}/tracking
 * - POST /api/v1/payments/cod/initiate
 * - GET /api/v1/payments/history
 * - GET /api/v1/payments/{order_id}
 * - POST /api/v1/payments/{order_id}/cod/confirm
 */
export const ordersPaymentsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    calculateCheckout: build.mutation<CheckoutCalculationResponse, CheckoutCalculateRequest>({
      query: (body) => ({
        url: '/api/v1/checkout/calculate',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<CheckoutCalculationResponse>,
    }),
    validateCheckout: build.mutation<CheckoutValidationResponse, CheckoutValidateRequest>({
      query: (body) => ({
        url: '/api/v1/checkout/validate',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<CheckoutValidationResponse>,
    }),
    listOrders: build.query<
      { items: BackendOrder[]; meta: PaginationMeta | null },
      {
        page?: number
        limit?: number
        status?: string
        date_from?: string
        date_to?: string
        search?: string
      } | void
    >({
      query: (params) => `/api/v1/orders${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendOrder[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Orders'],
    }),
    createOrder: build.mutation<BackendOrder, CreateOrderRequest>({
      query: ({ idempotency_key, ...body }) => {
        const idemKey =
          idempotency_key ||
          (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? `idem_${crypto.randomUUID()}`
            : `idem_${Date.now()}`)
        return {
          url: '/api/v1/orders',
          method: 'POST',
          headers: {
            'Idempotency-Key': idemKey,
          },
          body,
        }
      },
      transformResponse: unwrapEnvelope<BackendOrder>,
      invalidatesTags: ['Orders', 'Cart', 'Products'],
    }),
    getOrder: build.query<BackendOrder, string>({
      query: (orderId) => `/api/v1/orders/${encodeURIComponent(orderId)}`,
      transformResponse: unwrapEnvelope<BackendOrder>,
      providesTags: (_res, _err, id) => [{ type: 'Order', id }],
    }),
    cancelOrder: build.mutation<
      BackendOrder,
      { orderId: string; reason: string; reason_detail?: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendOrder>,
      invalidatesTags: (_res, _err, { orderId }) => ['Orders', { type: 'Order', id: orderId }],
    }),
    downloadOrderInvoice: build.query<Blob, string>({
      query: (orderId) => ({
        url: `/api/v1/orders/${encodeURIComponent(orderId)}/invoice`,
        responseHandler: (response) => response.blob(),
      }),
    }),
    getOrderTracking: build.query<BackendOrderTracking, string>({
      query: (orderId) => `/api/v1/orders/${encodeURIComponent(orderId)}/tracking`,
      transformResponse: unwrapEnvelope<BackendOrderTracking>,
      providesTags: (_res, _err, id) => [{ type: 'Order', id }],
    }),
    initiateCodPayment: build.mutation<BackendPaymentRecord, { order_id: string }>({
      query: (body) => ({
        url: '/api/v1/payments/cod/initiate',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendPaymentRecord>,
      invalidatesTags: ['Payments', 'Orders'],
    }),
    listPaymentHistory: build.query<
      { items: BackendPaymentRecord[]; meta: PaginationMeta | null },
      { page?: number; limit?: number; status?: string } | void
    >({
      query: (params) => `/api/v1/payments/history${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendPaymentRecord[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Payments'],
    }),
    getPaymentStatus: build.query<BackendPaymentRecord, string>({
      query: (orderId) => `/api/v1/payments/${encodeURIComponent(orderId)}`,
      transformResponse: unwrapEnvelope<BackendPaymentRecord>,
      providesTags: (_res, _err, id) => [{ type: 'Payments', id }],
    }),
    confirmCodCollection: build.mutation<
      BackendPaymentRecord,
      { orderId: string; collected_amount: number; notes?: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/payments/${encodeURIComponent(orderId)}/cod/confirm`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendPaymentRecord>,
      invalidatesTags: ['Payments', 'DeliveryOrders', 'Orders'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useCalculateCheckoutMutation,
  useValidateCheckoutMutation,
  useListOrdersQuery,
  useLazyListOrdersQuery,
  useCreateOrderMutation,
  useGetOrderQuery,
  useLazyGetOrderQuery,
  useCancelOrderMutation,
  useLazyDownloadOrderInvoiceQuery,
  useGetOrderTrackingQuery,
  useInitiateCodPaymentMutation,
  useListPaymentHistoryQuery,
  useGetPaymentStatusQuery,
  useConfirmCodCollectionMutation,
} = ordersPaymentsApi
