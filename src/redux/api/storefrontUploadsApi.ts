import {
  ApiResponse,
  BackendBanner,
  BackendCMSPage,
  BackendNotification,
  BackendOffer,
  PaginationMeta,
  UploadedFileData,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Notifications (3), Storefront & Public Content (6), and File Uploads (2) = 11 operations:
 * - GET /api/v1/notifications
 * - PATCH /api/v1/notifications/read-all
 * - PATCH /api/v1/notifications/{notification_id}/read
 * - GET /api/v1/banners
 * - GET /api/v1/offers
 * - GET /api/v1/pages
 * - GET /api/v1/pages/{slug}
 * - POST /api/v1/contact
 * - GET /api/v1/settings/public
 * - POST /api/v1/uploads/image
 * - POST /api/v1/uploads/document
 */
export const storefrontUploadsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listNotifications: build.query<
      { items: BackendNotification[]; meta: PaginationMeta | null },
      { page?: number; limit?: number; unread_only?: boolean } | void
    >({
      query: (params) => `/api/v1/notifications${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendNotification[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Notifications'],
    }),
    markAllNotificationsRead: build.mutation<ApiResponse<null>, void>({
      query: () => ({
        url: '/api/v1/notifications/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
    markNotificationRead: build.mutation<{ id: string; read: boolean }, string>({
      query: (notificationId) => ({
        url: `/api/v1/notifications/${encodeURIComponent(notificationId)}/read`,
        method: 'PATCH',
      }),
      transformResponse: unwrapEnvelope<{ id: string; read: boolean }>,
      invalidatesTags: ['Notifications'],
    }),
    listPublicBanners: build.query<BackendBanner[], { position?: string } | void>({
      query: (params) => `/api/v1/banners${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendBanner[]>,
      providesTags: ['Storefront'],
    }),
    listPublicOffers: build.query<BackendOffer[], void>({
      query: () => '/api/v1/offers',
      transformResponse: unwrapEnvelope<BackendOffer[]>,
      providesTags: ['Storefront'],
    }),
    listPublicCmsPages: build.query<BackendCMSPage[], void>({
      query: () => '/api/v1/pages',
      transformResponse: unwrapEnvelope<BackendCMSPage[]>,
      providesTags: ['Storefront'],
    }),
    getPublicCmsPage: build.query<BackendCMSPage, string>({
      query: (slug) => `/api/v1/pages/${encodeURIComponent(slug)}`,
      transformResponse: unwrapEnvelope<BackendCMSPage>,
      providesTags: (_res, _err, slug) => [{ type: 'Storefront', id: slug }],
    }),
    submitContactInquiry: build.mutation<
      { id: string; status: string; created_at: string },
      { name: string; email: string; phone?: string; subject?: string; message: string }
    >({
      query: (body) => ({
        url: '/api/v1/contact',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{ id: string; status: string; created_at: string }>,
    }),
    getPublicStoreSettings: build.query<Record<string, unknown>, void>({
      query: () => '/api/v1/settings/public',
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: ['Storefront'],
    }),
    uploadImage: build.mutation<UploadedFileData, { file: File; folder?: string }>({
      query: ({ file, folder = 'products' }) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', folder)
        return {
          url: '/api/v1/uploads/image',
          method: 'POST',
          body: formData,
        }
      },
      transformResponse: unwrapEnvelope<UploadedFileData>,
    }),
    uploadDocument: build.mutation<UploadedFileData, { file: File; folder?: string }>({
      query: ({ file, folder = 'documents' }) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', folder)
        return {
          url: '/api/v1/uploads/document',
          method: 'POST',
          body: formData,
        }
      },
      transformResponse: unwrapEnvelope<UploadedFileData>,
    }),
  }),
  overrideExisting: false,
})

export const {
  useListNotificationsQuery,
  useLazyListNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useListPublicBannersQuery,
  useListPublicOffersQuery,
  useListPublicCmsPagesQuery,
  useGetPublicCmsPageQuery,
  useSubmitContactInquiryMutation,
  useGetPublicStoreSettingsQuery,
  useUploadImageMutation,
  useUploadDocumentMutation,
} = storefrontUploadsApi
