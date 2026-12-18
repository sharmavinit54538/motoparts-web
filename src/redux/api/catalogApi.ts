import {
  ApiResponse,
  BackendBrand,
  BackendCategory,
  BackendProduct,
  BackendProductImageSet,
  BackendSearchSuggestion,
  PaginationMeta,
  ProductListQuery,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Product Catalog & Product Images endpoints (17 operations):
 * - GET /api/v1/products/images
 * - GET /api/v1/products/images/{identifier}
 * - GET /api/v1/brands
 * - GET /api/v1/brands/{brand_id}
 * - GET /api/v1/brands/{brand_id}/products
 * - GET /api/v1/categories
 * - GET /api/v1/categories/{category_id}
 * - GET /api/v1/categories/{category_id}/products
 * - GET /api/v1/products
 * - GET /api/v1/products/best-sellers
 * - GET /api/v1/products/featured
 * - GET /api/v1/products/new-arrivals
 * - GET /api/v1/products/slug/{slug}
 * - GET /api/v1/products/{product_id}
 * - GET /api/v1/products/{product_id}/related
 * - GET /api/v1/products/related/{product_id}
 * - GET /api/v1/search/suggestions
 */
export const catalogApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listProductImages: build.query<
      { items: BackendProductImageSet[]; meta: PaginationMeta | null },
      { search?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/products/images${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendProductImageSet[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['ProductImages'],
    }),
    getProductImages: build.query<BackendProductImageSet, string>({
      query: (identifier) => `/api/v1/products/images/${encodeURIComponent(identifier)}`,
      transformResponse: unwrapEnvelope<BackendProductImageSet>,
      providesTags: (_res, _err, id) => [{ type: 'ProductImages', id }],
    }),
    listBrands: build.query<
      { items: BackendBrand[]; meta: PaginationMeta | null },
      { is_oem?: boolean; page?: number; limit?: number } | void
    >({
      query: (params) => `/api/v1/brands${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendBrand[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Brands'],
    }),
    getBrand: build.query<BackendBrand, string>({
      query: (brandId) => `/api/v1/brands/${encodeURIComponent(brandId)}`,
      transformResponse: unwrapEnvelope<BackendBrand>,
      providesTags: (_res, _err, id) => [{ type: 'Brands', id }],
    }),
    getBrandProducts: build.query<
      { items: BackendProduct[]; meta: PaginationMeta | null },
      { brandId: string; page?: number; limit?: number; sort?: string }
    >({
      query: ({ brandId, ...params }) =>
        `/api/v1/brands/${encodeURIComponent(brandId)}/products${buildQueryString(params)}`,
      transformResponse: (res: ApiResponse<BackendProduct[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Products'],
    }),
    listCategories: build.query<BackendCategory[], { include_subcategories?: boolean } | void>({
      query: (params) => `/api/v1/categories${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendCategory[]>,
      providesTags: ['Categories'],
    }),
    getCategory: build.query<BackendCategory, string>({
      query: (categoryId) => `/api/v1/categories/${encodeURIComponent(categoryId)}`,
      transformResponse: unwrapEnvelope<BackendCategory>,
      providesTags: (_res, _err, id) => [{ type: 'Categories', id }],
    }),
    getCategoryProducts: build.query<
      { items: BackendProduct[]; meta: PaginationMeta | null },
      { categoryId: string; page?: number; limit?: number; sort?: string }
    >({
      query: ({ categoryId, ...params }) =>
        `/api/v1/categories/${encodeURIComponent(categoryId)}/products${buildQueryString(params)}`,
      transformResponse: (res: ApiResponse<BackendProduct[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Products'],
    }),
    listProducts: build.query<
      { items: BackendProduct[]; meta: PaginationMeta | null },
      ProductListQuery | void
    >({
      query: (params) =>
        `/api/v1/products${buildQueryString((params || undefined) as Record<string, unknown> | undefined)}`,
      transformResponse: (res: ApiResponse<BackendProduct[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Products'],
    }),
    getBestSellers: build.query<BackendProduct[], { limit?: number } | void>({
      query: (params) => `/api/v1/products/best-sellers${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendProduct[]>,
      providesTags: ['Products'],
    }),
    getFeaturedProducts: build.query<BackendProduct[], { limit?: number } | void>({
      query: (params) => `/api/v1/products/featured${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendProduct[]>,
      providesTags: ['Products'],
    }),
    getNewArrivals: build.query<BackendProduct[], { limit?: number } | void>({
      query: (params) => `/api/v1/products/new-arrivals${buildQueryString(params || undefined)}`,
      transformResponse: unwrapEnvelope<BackendProduct[]>,
      providesTags: ['Products'],
    }),
    getProductBySlug: build.query<BackendProduct, string>({
      query: (slug) => `/api/v1/products/slug/${encodeURIComponent(slug)}`,
      transformResponse: unwrapEnvelope<BackendProduct>,
      providesTags: (_res, _err, slug) => [{ type: 'Product', id: slug }],
    }),
    getProduct: build.query<BackendProduct, string>({
      query: (productId) => `/api/v1/products/${encodeURIComponent(productId)}`,
      transformResponse: unwrapEnvelope<BackendProduct>,
      providesTags: (_res, _err, id) => [{ type: 'Product', id }],
    }),
    getRelatedProducts: build.query<BackendProduct[], { productId: string; limit?: number }>({
      query: ({ productId, limit }) =>
        `/api/v1/products/${encodeURIComponent(productId)}/related${buildQueryString({ limit })}`,
      transformResponse: unwrapEnvelope<BackendProduct[]>,
      providesTags: ['Products'],
    }),
    getRelatedProductsAlt: build.query<BackendProduct[], { productId: string; limit?: number }>({
      query: ({ productId, limit }) =>
        `/api/v1/products/related/${encodeURIComponent(productId)}${buildQueryString({ limit })}`,
      transformResponse: unwrapEnvelope<BackendProduct[]>,
      providesTags: ['Products'],
    }),
    getSearchSuggestions: build.query<BackendSearchSuggestion[], { q: string; limit?: number }>({
      query: (params) => `/api/v1/search/suggestions${buildQueryString(params)}`,
      transformResponse: unwrapEnvelope<BackendSearchSuggestion[]>,
    }),
  }),
  overrideExisting: false,
})

export const {
  useListProductImagesQuery,
  useGetProductImagesQuery,
  useListBrandsQuery,
  useGetBrandQuery,
  useGetBrandProductsQuery,
  useListCategoriesQuery,
  useGetCategoryQuery,
  useGetCategoryProductsQuery,
  useListProductsQuery,
  useLazyListProductsQuery,
  useGetBestSellersQuery,
  useGetFeaturedProductsQuery,
  useGetNewArrivalsQuery,
  useGetProductBySlugQuery,
  useGetProductQuery,
  useGetRelatedProductsQuery,
  useGetRelatedProductsAltQuery,
  useGetSearchSuggestionsQuery,
  useLazyGetSearchSuggestionsQuery,
} = catalogApi
