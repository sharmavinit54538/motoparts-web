import {
  AdminDashboardResponse,
  ApiResponse,
  BackendOrder,
  BackendReturn,
  BackendReview,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Admin Operations, Analytics, Reports & Audit Logs endpoints (59 operations)
 */
export const adminOpsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Dashboard & Orders (6)
    adminDashboard: build.query<
      AdminDashboardResponse,
      { period?: string; date_from?: string; date_to?: string } | void
    >({
      query: (params) => `/api/v1/admin/dashboard${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<AdminDashboardResponse>,
      providesTags: ['AdminDashboard'],
    }),
    adminListOrders: build.query<
      { items: BackendOrder[]; meta: PaginationMeta | null },
      { page?: number; limit?: number; status?: string; search?: string } | void
    >({
      query: (params) => `/api/v1/admin/orders${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendOrder[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminOrders'],
    }),
    adminGetOrder: build.query<BackendOrder, string>({
      query: (orderId) => `/api/v1/admin/orders/${encodeURIComponent(orderId)}`,
      transformResponse: unwrapEnvelope<BackendOrder>,
      providesTags: (_res, _err, id) => [{ type: 'AdminOrders', id }],
    }),
    adminUpdateOrderStatus: build.mutation<
      BackendOrder,
      {
        orderId: string
        status: string
        notes?: string
        tracking_number?: string
        courier_name?: string
        cancellation_reason?: string
      }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/admin/orders/${encodeURIComponent(orderId)}/status`,
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendOrder>,
      invalidatesTags: ['AdminOrders', 'AdminDashboard', 'Orders'],
    }),
    adminAssignDelivery: build.mutation<
      { assignment_id: string; order_id: string; status: string },
      { orderId: string; delivery_user_id: string; pickup_warehouse_id?: string; notes?: string }
    >({
      query: ({ orderId, ...body }) => ({
        url: `/api/v1/admin/orders/${encodeURIComponent(orderId)}/assign-delivery`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{ assignment_id: string; order_id: string; status: string }>,
      invalidatesTags: ['AdminOrders', 'DeliveryOrders'],
    }),
    adminOrderTimeline: build.query<Array<Record<string, unknown>>, string>({
      query: (orderId) => `/api/v1/admin/orders/${encodeURIComponent(orderId)}/timeline`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminOrders', id }],
    }),

    // Customers (5)
    adminListCustomers: build.query<
      { items: Array<Record<string, unknown>>; meta: PaginationMeta | null },
      { page?: number; limit?: number; search?: string } | void
    >({
      query: (params) => `/api/v1/admin/customers${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<Array<Record<string, unknown>>>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminCustomers'],
    }),
    adminGetCustomer: build.query<Record<string, unknown>, string>({
      query: (customerId) => `/api/v1/admin/customers/${encodeURIComponent(customerId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminCustomers', id }],
    }),
    adminCustomerAddresses: build.query<Array<Record<string, unknown>>, string>({
      query: (customerId) => `/api/v1/admin/customers/${encodeURIComponent(customerId)}/addresses`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
    }),
    adminCustomerOrders: build.query<BackendOrder[], string>({
      query: (customerId) => `/api/v1/admin/customers/${encodeURIComponent(customerId)}/orders`,
      transformResponse: unwrapEnvelope<BackendOrder[]>,
    }),
    adminUpdateCustomerStatus: build.mutation<
      { id: string; status: string },
      { customerId: string; status: string }
    >({
      query: ({ customerId, status }) => ({
        url: `/api/v1/admin/customers/${encodeURIComponent(customerId)}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: unwrapEnvelope<{ id: string; status: string }>,
      invalidatesTags: ['AdminCustomers'],
    }),

    // Delivery Personnel (7)
    adminListDeliveryPersonnel: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/delivery-personnel',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminDelivery'],
    }),
    adminCreateDeliveryPerson: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/delivery-personnel',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminDelivery'],
    }),
    adminGetDeliveryPerson: build.query<Record<string, unknown>, string>({
      query: (personId) => `/api/v1/admin/delivery-personnel/${encodeURIComponent(personId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminDelivery', id }],
    }),
    adminUpdateDeliveryPerson: build.mutation<
      Record<string, unknown>,
      { personId: string; data: Record<string, unknown> }
    >({
      query: ({ personId, data }) => ({
        url: `/api/v1/admin/delivery-personnel/${encodeURIComponent(personId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminDelivery'],
    }),
    adminUpdateDeliveryStatus: build.mutation<
      { id: string; status: string },
      { personId: string; status: string }
    >({
      query: ({ personId, status }) => ({
        url: `/api/v1/admin/delivery-personnel/${encodeURIComponent(personId)}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: unwrapEnvelope<{ id: string; status: string }>,
      invalidatesTags: ['AdminDelivery'],
    }),
    adminDeliveryPerformance: build.query<Record<string, unknown>, string>({
      query: (personId) => `/api/v1/admin/delivery-personnel/${encodeURIComponent(personId)}/performance`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
    }),
    adminDeliverySettlements: build.query<Array<Record<string, unknown>>, string>({
      query: (personId) => `/api/v1/admin/delivery-personnel/${encodeURIComponent(personId)}/settlements`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
    }),

    // Returns & Reviews (5)
    adminListReturns: build.query<
      { items: BackendReturn[]; meta: PaginationMeta | null },
      { status?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/admin/returns${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendReturn[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminReturns'],
    }),
    adminGetReturn: build.query<BackendReturn, string>({
      query: (returnId) => `/api/v1/admin/returns/${encodeURIComponent(returnId)}`,
      transformResponse: unwrapEnvelope<BackendReturn>,
      providesTags: (_res, _err, id) => [{ type: 'AdminReturns', id }],
    }),
    adminListReviews: build.query<BackendReview[], { is_approved?: boolean } | void>({
      query: (params) => `/api/v1/admin/reviews${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendReview[]>,
      providesTags: ['AdminReviews'],
    }),
    adminApproveReview: build.mutation<{ id: string; is_approved: boolean }, string>({
      query: (reviewId) => ({
        url: `/api/v1/admin/reviews/${encodeURIComponent(reviewId)}/approve`,
        method: 'PATCH',
      }),
      transformResponse: unwrapEnvelope<{ id: string; is_approved: boolean }>,
      invalidatesTags: ['AdminReviews', 'Reviews'],
    }),
    adminRejectReview: build.mutation<ApiResponse<null>, string>({
      query: (reviewId) => ({
        url: `/api/v1/admin/reviews/${encodeURIComponent(reviewId)}/reject`,
        method: 'PATCH',
      }),
      invalidatesTags: ['AdminReviews', 'Reviews'],
    }),

    // Coupons (5)
    adminListCoupons: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/coupons',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminCoupons'],
    }),
    adminCreateCoupon: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/coupons',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminCoupons', 'Storefront'],
    }),
    adminGetCoupon: build.query<Record<string, unknown>, string>({
      query: (couponId) => `/api/v1/admin/coupons/${encodeURIComponent(couponId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminCoupons', id }],
    }),
    adminUpdateCoupon: build.mutation<
      Record<string, unknown>,
      { couponId: string; data: Record<string, unknown> }
    >({
      query: ({ couponId, data }) => ({
        url: `/api/v1/admin/coupons/${encodeURIComponent(couponId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminCoupons', 'Storefront'],
    }),
    adminDeleteCoupon: build.mutation<ApiResponse<null>, string>({
      query: (couponId) => ({
        url: `/api/v1/admin/coupons/${encodeURIComponent(couponId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminCoupons', 'Storefront'],
    }),

    // Banners (5)
    adminListBanners: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/banners',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBanners'],
    }),
    adminCreateBanner: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/banners',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBanners', 'Storefront'],
    }),
    adminGetBanner: build.query<Record<string, unknown>, string>({
      query: (bannerId) => `/api/v1/admin/banners/${encodeURIComponent(bannerId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBanners', id }],
    }),
    adminUpdateBanner: build.mutation<
      Record<string, unknown>,
      { bannerId: string; data: Record<string, unknown> }
    >({
      query: ({ bannerId, data }) => ({
        url: `/api/v1/admin/banners/${encodeURIComponent(bannerId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBanners', 'Storefront'],
    }),
    adminDeleteBanner: build.mutation<ApiResponse<null>, string>({
      query: (bannerId) => ({
        url: `/api/v1/admin/banners/${encodeURIComponent(bannerId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBanners', 'Storefront'],
    }),

    // CMS Content & Inquiries (3)
    adminListCmsPages: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/content',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminContent'],
    }),
    adminUpsertCmsPage: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/content',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminContent', 'Storefront'],
    }),
    adminListInquiries: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/inquiries',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminInquiries'],
    }),

    // Shipping Zones & Serviceable Postcodes (8)
    adminListShippingZones: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/shipping-zones',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminShipping'],
    }),
    adminCreateShippingZone: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/shipping-zones',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminShipping'],
    }),
    adminGetShippingZone: build.query<Record<string, unknown>, string>({
      query: (zoneId) => `/api/v1/admin/shipping-zones/${encodeURIComponent(zoneId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminShipping', id }],
    }),
    adminUpdateShippingZone: build.mutation<
      Record<string, unknown>,
      { zoneId: string; data: Record<string, unknown> }
    >({
      query: ({ zoneId, data }) => ({
        url: `/api/v1/admin/shipping-zones/${encodeURIComponent(zoneId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminShipping'],
    }),
    adminDeleteShippingZone: build.mutation<ApiResponse<null>, string>({
      query: (zoneId) => ({
        url: `/api/v1/admin/shipping-zones/${encodeURIComponent(zoneId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminShipping'],
    }),
    adminListPostcodes: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/serviceable-postcodes',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminPostcodes'],
    }),
    adminCreatePostcode: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/serviceable-postcodes',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminPostcodes'],
    }),
    adminDeletePostcode: build.mutation<ApiResponse<null>, string>({
      query: (pincode) => ({
        url: `/api/v1/admin/serviceable-postcodes/${encodeURIComponent(pincode)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminPostcodes'],
    }),

    // Warehouses, Suppliers, Roles & Settings (7)
    adminListWarehouses: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/warehouses',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminWarehouses'],
    }),
    adminCreateWarehouse: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/warehouses',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminWarehouses'],
    }),
    adminListSuppliers: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/suppliers',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminSuppliers'],
    }),
    adminCreateSupplier: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/suppliers',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminSuppliers'],
    }),
    adminListRoles: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/roles',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminRoles'],
    }),
    adminGetSettings: build.query<Record<string, unknown>, void>({
      query: () => '/api/v1/admin/settings',
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: ['AdminSettings'],
    }),
    adminUpdateSettings: build.mutation<
      Record<string, unknown>,
      { settings: Record<string, unknown> }
    >({
      query: (body) => ({
        url: '/api/v1/admin/settings',
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminSettings', 'Storefront'],
    }),

    // Reports & Audit Logs (8)
    adminReportSales: build.query<Array<{ month: string; revenue: number; orders: number }>, void>({
      query: () => '/api/v1/admin/reports/sales',
      transformResponse: unwrapEnvelope<Array<{ month: string; revenue: number; orders: number }>>,
      providesTags: ['AdminReports'],
    }),
    adminReportOrders: build.query<Array<{ status: string; count: number; total_amount: number }>, void>({
      query: () => '/api/v1/admin/reports/orders',
      transformResponse: unwrapEnvelope<Array<{ status: string; count: number; total_amount: number }>>,
      providesTags: ['AdminReports'],
    }),
    adminReportProducts: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/reports/products',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminReports'],
    }),
    adminReportCustomers: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/reports/customers',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminReports'],
    }),
    adminReportInventory: build.query<Record<string, unknown>, void>({
      query: () => '/api/v1/admin/reports/inventory',
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: ['AdminReports'],
    }),
    adminReportDeliveryPerformance: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/reports/delivery-performance',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminReports'],
    }),
    adminReportFinancial: build.query<Record<string, unknown>, void>({
      query: () => '/api/v1/admin/reports/financial',
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: ['AdminReports'],
    }),
    adminAuditLogs: build.query<
      { items: Array<Record<string, unknown>>; meta: PaginationMeta | null },
      { page?: number; limit?: number; action?: string; resource?: string } | void
    >({
      query: (params) => `/api/v1/admin/audit-logs${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<Array<Record<string, unknown>>>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminAuditLogs'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useAdminDashboardQuery,
  useLazyAdminDashboardQuery,
  useAdminListOrdersQuery,
  useAdminGetOrderQuery,
  useAdminUpdateOrderStatusMutation,
  useAdminAssignDeliveryMutation,
  useAdminOrderTimelineQuery,
  useAdminListCustomersQuery,
  useAdminGetCustomerQuery,
  useAdminCustomerAddressesQuery,
  useAdminCustomerOrdersQuery,
  useAdminUpdateCustomerStatusMutation,
  useAdminListDeliveryPersonnelQuery,
  useAdminCreateDeliveryPersonMutation,
  useAdminGetDeliveryPersonQuery,
  useAdminUpdateDeliveryPersonMutation,
  useAdminUpdateDeliveryStatusMutation,
  useAdminDeliveryPerformanceQuery,
  useAdminDeliverySettlementsQuery,
  useAdminListReturnsQuery,
  useAdminGetReturnQuery,
  useAdminListReviewsQuery,
  useAdminApproveReviewMutation,
  useAdminRejectReviewMutation,
  useAdminListCouponsQuery,
  useAdminCreateCouponMutation,
  useAdminGetCouponQuery,
  useAdminUpdateCouponMutation,
  useAdminDeleteCouponMutation,
  useAdminListBannersQuery,
  useAdminCreateBannerMutation,
  useAdminGetBannerQuery,
  useAdminUpdateBannerMutation,
  useAdminDeleteBannerMutation,
  useAdminListCmsPagesQuery,
  useAdminUpsertCmsPageMutation,
  useAdminListInquiriesQuery,
  useAdminListShippingZonesQuery,
  useAdminCreateShippingZoneMutation,
  useAdminGetShippingZoneQuery,
  useAdminUpdateShippingZoneMutation,
  useAdminDeleteShippingZoneMutation,
  useAdminListPostcodesQuery,
  useAdminCreatePostcodeMutation,
  useAdminDeletePostcodeMutation,
  useAdminListWarehousesQuery,
  useAdminCreateWarehouseMutation,
  useAdminListSuppliersQuery,
  useAdminCreateSupplierMutation,
  useAdminListRolesQuery,
  useAdminGetSettingsQuery,
  useAdminUpdateSettingsMutation,
  useAdminReportSalesQuery,
  useAdminReportOrdersQuery,
  useAdminReportProductsQuery,
  useAdminReportCustomersQuery,
  useAdminReportInventoryQuery,
  useAdminReportDeliveryPerformanceQuery,
  useAdminReportFinancialQuery,
  useAdminAuditLogsQuery,
} = adminOpsApi
