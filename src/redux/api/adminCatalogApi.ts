import {
  ApiResponse,
  BackendProduct,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Admin Catalog, Bike Hierarchy, Compatibility & Inventory endpoints (46 operations):
 * Products (7) + Categories/Brands (10) + Bike Hierarchy (20) + Compatibility/Inventory (9)
 */
export const adminCatalogApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Products (7)
    adminListProducts: build.query<
      { items: BackendProduct[]; meta: PaginationMeta | null },
      {
        page?: number
        limit?: number
        search?: string
        is_active?: boolean
        category_id?: string
        brand_id?: string
      } | void
    >({
      query: (params) => `/api/v1/admin/products${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendProduct[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminProducts'],
    }),
    adminCreateProduct: build.mutation<BackendProduct, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/products',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendProduct>,
      invalidatesTags: ['AdminProducts', 'Products', 'AdminInventory', 'AdminDashboard'],
    }),
    adminBulkImportProducts: build.mutation<{ created: number; errors: string[] }, File>({
      query: (file) => {
        const formData = new FormData()
        formData.append('file', file)
        return {
          url: '/api/v1/admin/products/bulk-import',
          method: 'POST',
          body: formData,
        }
      },
      transformResponse: unwrapEnvelope<{ created: number; errors: string[] }>,
      invalidatesTags: ['AdminProducts', 'Products', 'AdminInventory', 'AdminDashboard'],
    }),
    adminExportProductsCsv: build.query<string, void>({
      query: () => ({
        url: '/api/v1/admin/products/export',
        responseHandler: (response) => response.text(),
      }),
    }),
    adminGetProduct: build.query<BackendProduct, string>({
      query: (productId) => `/api/v1/admin/products/${encodeURIComponent(productId)}`,
      transformResponse: unwrapEnvelope<BackendProduct>,
      providesTags: (_res, _err, id) => [{ type: 'AdminProducts', id }],
    }),
    adminUpdateProduct: build.mutation<
      BackendProduct,
      { productId: string; data: Record<string, unknown> }
    >({
      query: ({ productId, data }) => ({
        url: `/api/v1/admin/products/${encodeURIComponent(productId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<BackendProduct>,
      invalidatesTags: ['AdminProducts', 'Products', 'Product', 'AdminInventory'],
    }),
    adminDeactivateProduct: build.mutation<ApiResponse<null>, string>({
      query: (productId) => ({
        url: `/api/v1/admin/products/${encodeURIComponent(productId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminProducts', 'Products', 'AdminInventory', 'AdminDashboard'],
    }),

    // Categories (5)
    adminListCategories: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/categories',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminCategories'],
    }),
    adminCreateCategory: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/categories',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminCategories', 'Categories'],
    }),
    adminGetCategory: build.query<Record<string, unknown>, string>({
      query: (catId) => `/api/v1/admin/categories/${encodeURIComponent(catId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminCategories', id }],
    }),
    adminUpdateCategory: build.mutation<
      Record<string, unknown>,
      { catId: string; data: Record<string, unknown> }
    >({
      query: ({ catId, data }) => ({
        url: `/api/v1/admin/categories/${encodeURIComponent(catId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminCategories', 'Categories'],
    }),
    adminDeleteCategory: build.mutation<ApiResponse<null>, string>({
      query: (catId) => ({
        url: `/api/v1/admin/categories/${encodeURIComponent(catId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminCategories', 'Categories'],
    }),

    // Brands (5)
    adminListBrands: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/brands',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBrands'],
    }),
    adminCreateBrand: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/brands',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBrands', 'Brands'],
    }),
    adminGetBrand: build.query<Record<string, unknown>, string>({
      query: (brandId) => `/api/v1/admin/brands/${encodeURIComponent(brandId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBrands', id }],
    }),
    adminUpdateBrand: build.mutation<
      Record<string, unknown>,
      { brandId: string; data: Record<string, unknown> }
    >({
      query: ({ brandId, data }) => ({
        url: `/api/v1/admin/brands/${encodeURIComponent(brandId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBrands', 'Brands'],
    }),
    adminDeleteBrand: build.mutation<ApiResponse<null>, string>({
      query: (brandId) => ({
        url: `/api/v1/admin/brands/${encodeURIComponent(brandId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBrands', 'Brands'],
    }),

    // Bike Hierarchy (20)
    adminListBikeBrands: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/bike-brands',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBikes'],
    }),
    adminCreateBikeBrand: build.mutation<Record<string, unknown>, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/bike-brands',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminGetBikeBrand: build.query<Record<string, unknown>, string>({
      query: (brandId) => `/api/v1/admin/bike-brands/${encodeURIComponent(brandId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBikes', id }],
    }),
    adminUpdateBikeBrand: build.mutation<
      Record<string, unknown>,
      { brandId: string; data: Record<string, unknown> }
    >({
      query: ({ brandId, data }) => ({
        url: `/api/v1/admin/bike-brands/${encodeURIComponent(brandId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminDeleteBikeBrand: build.mutation<ApiResponse<null>, string>({
      query: (brandId) => ({
        url: `/api/v1/admin/bike-brands/${encodeURIComponent(brandId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminListBikeModels: build.query<Array<Record<string, unknown>>, string>({
      query: (brandId) => `/api/v1/admin/bike-brands/${encodeURIComponent(brandId)}/models`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBikes'],
    }),
    adminCreateBikeModel: build.mutation<
      Record<string, unknown>,
      { brandId: string; data: Record<string, unknown> }
    >({
      query: ({ brandId, data }) => ({
        url: `/api/v1/admin/bike-brands/${encodeURIComponent(brandId)}/models`,
        method: 'POST',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminGetBikeModel: build.query<Record<string, unknown>, string>({
      query: (modelId) => `/api/v1/admin/bike-models/${encodeURIComponent(modelId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBikes', id }],
    }),
    adminUpdateBikeModel: build.mutation<
      Record<string, unknown>,
      { modelId: string; data: Record<string, unknown> }
    >({
      query: ({ modelId, data }) => ({
        url: `/api/v1/admin/bike-models/${encodeURIComponent(modelId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminDeleteBikeModel: build.mutation<ApiResponse<null>, string>({
      query: (modelId) => ({
        url: `/api/v1/admin/bike-models/${encodeURIComponent(modelId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminListBikeYears: build.query<Array<Record<string, unknown>>, string>({
      query: (modelId) => `/api/v1/admin/bike-models/${encodeURIComponent(modelId)}/years`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBikes'],
    }),
    adminCreateBikeYear: build.mutation<
      Record<string, unknown>,
      { modelId: string; year: number; is_active?: boolean }
    >({
      query: ({ modelId, ...body }) => ({
        url: `/api/v1/admin/bike-models/${encodeURIComponent(modelId)}/years`,
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminGetBikeYear: build.query<Record<string, unknown>, string>({
      query: (yearId) => `/api/v1/admin/bike-years/${encodeURIComponent(yearId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBikes', id }],
    }),
    adminUpdateBikeYear: build.mutation<
      Record<string, unknown>,
      { yearId: string; year: number; is_active?: boolean }
    >({
      query: ({ yearId, ...body }) => ({
        url: `/api/v1/admin/bike-years/${encodeURIComponent(yearId)}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminDeleteBikeYear: build.mutation<ApiResponse<null>, string>({
      query: (yearId) => ({
        url: `/api/v1/admin/bike-years/${encodeURIComponent(yearId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminListBikeVariants: build.query<Array<Record<string, unknown>>, string>({
      query: (yearId) => `/api/v1/admin/bike-years/${encodeURIComponent(yearId)}/variants`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminBikes'],
    }),
    adminCreateBikeVariant: build.mutation<
      Record<string, unknown>,
      { yearId: string; data: Record<string, unknown> }
    >({
      query: ({ yearId, data }) => ({
        url: `/api/v1/admin/bike-years/${encodeURIComponent(yearId)}/variants`,
        method: 'POST',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminGetBikeVariant: build.query<Record<string, unknown>, string>({
      query: (variantId) => `/api/v1/admin/bike-variants/${encodeURIComponent(variantId)}`,
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminBikes', id }],
    }),
    adminUpdateBikeVariant: build.mutation<
      Record<string, unknown>,
      { variantId: string; data: Record<string, unknown> }
    >({
      query: ({ variantId, data }) => ({
        url: `/api/v1/admin/bike-variants/${encodeURIComponent(variantId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),
    adminDeleteBikeVariant: build.mutation<ApiResponse<null>, string>({
      query: (variantId) => ({
        url: `/api/v1/admin/bike-variants/${encodeURIComponent(variantId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminBikes', 'BikeBrands'],
    }),

    // Compatibility & Inventory (9)
    adminListCompatibilities: build.query<
      { items: Array<Record<string, unknown>>; meta: PaginationMeta | null },
      { product_id?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/admin/compatibility${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<Array<Record<string, unknown>>>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminCompatibility'],
    }),
    adminCreateCompatibility: build.mutation<{ id: string }, Record<string, unknown>>({
      query: (body) => ({
        url: '/api/v1/admin/compatibility',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{ id: string }>,
      invalidatesTags: ['AdminCompatibility', 'Products', 'Product'],
    }),
    adminBulkCompatibility: build.mutation<{ created: number }, { items: Array<Record<string, unknown>> }>({
      query: (body) => ({
        url: '/api/v1/admin/compatibility/bulk',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<{ created: number }>,
      invalidatesTags: ['AdminCompatibility', 'Products', 'Product'],
    }),
    adminDeleteCompatibility: build.mutation<ApiResponse<null>, string>({
      query: (compId) => ({
        url: `/api/v1/admin/compatibility/${encodeURIComponent(compId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminCompatibility', 'Products', 'Product'],
    }),
    adminListInventory: build.query<
      { items: Array<Record<string, unknown>>; meta: PaginationMeta | null },
      { page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/admin/inventory${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<Array<Record<string, unknown>>>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['AdminInventory'],
    }),
    adminLowStockInventory: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/inventory/low-stock',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminInventory'],
    }),
    adminOutOfStockInventory: build.query<Array<Record<string, unknown>>, void>({
      query: () => '/api/v1/admin/inventory/out-of-stock',
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: ['AdminInventory'],
    }),
    adminInventoryHistory: build.query<Array<Record<string, unknown>>, string>({
      query: (productId) => `/api/v1/admin/inventory/history/${encodeURIComponent(productId)}`,
      transformResponse: unwrapEnvelope<Array<Record<string, unknown>>>,
      providesTags: (_res, _err, id) => [{ type: 'AdminInventory', id }],
    }),
    adminAdjustInventory: build.mutation<
      Record<string, unknown>,
      { productId: string; quantity_change: number; type?: string; notes?: string }
    >({
      query: ({ productId, ...body }) => ({
        url: `/api/v1/admin/inventory/${encodeURIComponent(productId)}/adjust`,
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<Record<string, unknown>>,
      invalidatesTags: ['AdminInventory', 'AdminProducts', 'Products', 'AdminDashboard'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useAdminListProductsQuery,
  useAdminCreateProductMutation,
  useAdminBulkImportProductsMutation,
  useLazyAdminExportProductsCsvQuery,
  useAdminGetProductQuery,
  useAdminUpdateProductMutation,
  useAdminDeactivateProductMutation,
  useAdminListCategoriesQuery,
  useAdminCreateCategoryMutation,
  useAdminGetCategoryQuery,
  useAdminUpdateCategoryMutation,
  useAdminDeleteCategoryMutation,
  useAdminListBrandsQuery,
  useAdminCreateBrandMutation,
  useAdminGetBrandQuery,
  useAdminUpdateBrandMutation,
  useAdminDeleteBrandMutation,
  useAdminListBikeBrandsQuery,
  useAdminCreateBikeBrandMutation,
  useAdminGetBikeBrandQuery,
  useAdminUpdateBikeBrandMutation,
  useAdminDeleteBikeBrandMutation,
  useAdminListBikeModelsQuery,
  useAdminCreateBikeModelMutation,
  useAdminGetBikeModelQuery,
  useAdminUpdateBikeModelMutation,
  useAdminDeleteBikeModelMutation,
  useAdminListBikeYearsQuery,
  useAdminCreateBikeYearMutation,
  useAdminGetBikeYearQuery,
  useAdminUpdateBikeYearMutation,
  useAdminDeleteBikeYearMutation,
  useAdminListBikeVariantsQuery,
  useAdminCreateBikeVariantMutation,
  useAdminGetBikeVariantQuery,
  useAdminUpdateBikeVariantMutation,
  useAdminDeleteBikeVariantMutation,
  useAdminListCompatibilitiesQuery,
  useAdminCreateCompatibilityMutation,
  useAdminBulkCompatibilityMutation,
  useAdminDeleteCompatibilityMutation,
  useAdminListInventoryQuery,
  useAdminLowStockInventoryQuery,
  useAdminOutOfStockInventoryQuery,
  useAdminInventoryHistoryQuery,
  useAdminAdjustInventoryMutation,
} = adminCatalogApi
