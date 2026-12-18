import {
  ApiResponse,
  BackendReturn,
  BackendReview,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Returns, Refunds & Reviews endpoints (16 operations):
 * Returns & Refunds (11):
 * - GET /api/v1/returns
 * - POST /api/v1/returns
 * - GET /api/v1/returns/{return_id}
 * - POST /api/v1/returns/{return_id}/approve
 * - POST /api/v1/returns/{return_id}/reject
 * - POST /api/v1/returns/{return_id}/pickup
 * - POST /api/v1/refunds/{return_id}/process
 * - POST /api/v1/admin/returns/{return_id}/approve
 * - POST /api/v1/admin/returns/{return_id}/reject
 * - POST /api/v1/admin/returns/{return_id}/pickup
 * - POST /api/v1/admin/refunds/{return_id}/process
 * Reviews (5):
 * - GET /api/v1/products/{product_id}/reviews
 * - POST /api/v1/products/{product_id}/reviews
 * - PATCH /api/v1/reviews/{review_id}
 * - DELETE /api/v1/reviews/{review_id}
 * - POST /api/v1/reviews/{review_id}/helpful
 */
export const returnsReviewsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listCustomerReturns: build.query<
      { items: BackendReturn[]; meta: PaginationMeta | null },
      { page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/returns${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendReturn[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Returns'],
    }),
    createReturnRequest: build.mutation<
      BackendReturn,
      {
        order_id: string
        items: Array<{ order_item_id: string; quantity?: number; reason: string; reason_detail?: string }>
        images?: string[]
        preferred_pickup_date?: string
      }
    >({
      query: (body) => ({
        url: '/api/v1/returns',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'Orders', 'AdminReturns'],
    }),
    getReturnDetail: build.query<BackendReturn, string>({
      query: (returnId) => `/api/v1/returns/${encodeURIComponent(returnId)}`,
      transformResponse: unwrapEnvelope<BackendReturn>,
      providesTags: (_res, _err, id) => [{ type: 'Returns', id }],
    }),
    approveReturn: build.mutation<
      BackendReturn,
      { returnId: string; notes?: string; pickup_scheduled_at?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/returns/${encodeURIComponent(returnId)}/approve`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    rejectReturn: build.mutation<
      BackendReturn,
      { returnId: string; reason: string; notes?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/returns/${encodeURIComponent(returnId)}/reject`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    scheduleOrCompleteReturnPickup: build.mutation<
      BackendReturn,
      {
        returnId: string
        pickup_scheduled_at?: string
        mark_picked_up?: boolean
        restock_eligible?: boolean
        inspection_notes?: string
      }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/returns/${encodeURIComponent(returnId)}/pickup`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    processRefund: build.mutation<
      { id: string; refund_number: string; return_id: string; status: string; amount: number; processed_at?: string },
      { returnId: string; method?: string; gateway_reference?: string; notes?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/refunds/${encodeURIComponent(returnId)}/process`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{
        id: string
        refund_number: string
        return_id: string
        status: string
        amount: number
        processed_at?: string
      }>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders', 'AdminInventory'],
    }),
    // Admin alias endpoints (explicitly registered on FastAPI)
    adminApproveReturn: build.mutation<
      BackendReturn,
      { returnId: string; notes?: string; pickup_scheduled_at?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/admin/returns/${encodeURIComponent(returnId)}/approve`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    adminRejectReturn: build.mutation<
      BackendReturn,
      { returnId: string; reason: string; notes?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/admin/returns/${encodeURIComponent(returnId)}/reject`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    adminScheduleReturnPickup: build.mutation<
      BackendReturn,
      {
        returnId: string
        pickup_scheduled_at?: string
        mark_picked_up?: boolean
        restock_eligible?: boolean
        inspection_notes?: string
      }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/admin/returns/${encodeURIComponent(returnId)}/pickup`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReturn>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders'],
    }),
    adminProcessRefund: build.mutation<
      { id: string; refund_number: string; return_id: string; status: string; amount: number; processed_at?: string },
      { returnId: string; method?: string; gateway_reference?: string; notes?: string }
    >({
      query: ({ returnId, ...body }) => ({
        url: `/api/v1/admin/refunds/${encodeURIComponent(returnId)}/process`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{
        id: string
        refund_number: string
        return_id: string
        status: string
        amount: number
        processed_at?: string
      }>,
      invalidatesTags: ['Returns', 'AdminReturns', 'Orders', 'AdminInventory'],
    }),

    // Reviews
    listProductReviews: build.query<
      { items: BackendReview[]; meta: PaginationMeta | null },
      { productId: string; page?: number; limit?: number; rating?: number; verified_only?: boolean }
    >({
      query: ({ productId, ...params }) =>
        `/api/v1/products/${encodeURIComponent(productId)}/reviews${buildQueryString(params)}`,
      transformResponse: (res: ApiResponse<BackendReview[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: (_res, _err, { productId }) => [{ type: 'Reviews', id: productId }],
    }),
    submitProductReview: build.mutation<
      BackendReview,
      { productId: string; rating: number; title?: string; comment?: string; images?: string[] }
    >({
      query: ({ productId, ...body }) => ({
        url: `/api/v1/products/${encodeURIComponent(productId)}/reviews`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReview>,
      invalidatesTags: (_res, _err, { productId }) => [
        { type: 'Reviews', id: productId },
        'AdminReviews',
      ],
    }),
    updateReview: build.mutation<
      BackendReview,
      { reviewId: string; rating?: number; title?: string; comment?: string }
    >({
      query: ({ reviewId, ...body }) => ({
        url: `/api/v1/reviews/${encodeURIComponent(reviewId)}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendReview>,
      invalidatesTags: ['Reviews', 'AdminReviews'],
    }),
    deleteReview: build.mutation<void, string>({
      query: (reviewId) => ({
        url: `/api/v1/reviews/${encodeURIComponent(reviewId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reviews', 'AdminReviews'],
    }),
    markReviewHelpful: build.mutation<{ id: string; helpful: number }, string>({
      query: (reviewId) => ({
        url: `/api/v1/reviews/${encodeURIComponent(reviewId)}/helpful`,
        method: 'POST',
      }),
      transformResponse: unwrapEnvelope<{ id: string; helpful: number }>,
      invalidatesTags: ['Reviews'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useListCustomerReturnsQuery,
  useCreateReturnRequestMutation,
  useGetReturnDetailQuery,
  useApproveReturnMutation,
  useRejectReturnMutation,
  useScheduleOrCompleteReturnPickupMutation,
  useProcessRefundMutation,
  useAdminApproveReturnMutation,
  useAdminRejectReturnMutation,
  useAdminScheduleReturnPickupMutation,
  useAdminProcessRefundMutation,
  useListProductReviewsQuery,
  useSubmitProductReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useMarkReviewHelpfulMutation,
} = returnsReviewsApi
