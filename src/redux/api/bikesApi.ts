import {
  ApiResponse,
  BackendBikeBrand,
  BackendBikeModel,
  BackendBikeVariant,
  BackendBikeYear,
  BackendProduct,
  BackendSavedBike,
  CompatibilityCheckParams,
  CompatibilityCheckResponse,
  GarageBikeCreateRequest,
  PaginationMeta,
} from '@/types/api'
import { baseApi, buildQueryString, unwrapEnvelope, unwrapPaginatedEnvelope } from './baseApi'

/**
 * Bikes, Compatibility & Customer Garage endpoints (10 operations):
 * - GET /api/v1/bike-brands
 * - GET /api/v1/bike-brands/{brand_id}/models
 * - GET /api/v1/bike-models/{model_id}/years
 * - GET /api/v1/bike-years/{year_id}/variants
 * - GET /api/v1/compatibility/check
 * - GET /api/v1/garage
 * - POST /api/v1/garage
 * - GET /api/v1/garage/compatible-parts
 * - PATCH /api/v1/garage/{bike_id}/primary
 * - DELETE /api/v1/garage/{bike_id}
 */
export const bikesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listBikeBrands: build.query<BackendBikeBrand[], { include_hierarchy?: boolean } | void>({
      query: (params) =>
        `/api/v1/bike-brands${buildQueryString(params ? { include_hierarchy: params.include_hierarchy } : undefined)}`,
      transformResponse: unwrapEnvelope<BackendBikeBrand[]>,
      providesTags: ['BikeBrands'],
    }),
    listModelsForBrand: build.query<BackendBikeModel[], string>({
      query: (brandId) => `/api/v1/bike-brands/${encodeURIComponent(brandId)}/models`,
      transformResponse: unwrapEnvelope<BackendBikeModel[]>,
      providesTags: ['BikeBrands'],
    }),
    listYearsForModel: build.query<BackendBikeYear[], string>({
      query: (modelId) => `/api/v1/bike-models/${encodeURIComponent(modelId)}/years`,
      transformResponse: unwrapEnvelope<BackendBikeYear[]>,
      providesTags: ['BikeBrands'],
    }),
    listVariantsForYear: build.query<BackendBikeVariant[], string>({
      query: (yearId) => `/api/v1/bike-years/${encodeURIComponent(yearId)}/variants`,
      transformResponse: unwrapEnvelope<BackendBikeVariant[]>,
      providesTags: ['BikeBrands'],
    }),
    checkCompatibility: build.query<CompatibilityCheckResponse, CompatibilityCheckParams>({
      query: (params) =>
        `/api/v1/compatibility/check${buildQueryString(params as unknown as Record<string, unknown>)}`,
      transformResponse: unwrapEnvelope<CompatibilityCheckResponse>,
    }),
    listGarageBikes: build.query<BackendSavedBike[], void>({
      query: () => '/api/v1/garage',
      transformResponse: unwrapEnvelope<BackendSavedBike[]>,
      providesTags: ['Garage'],
    }),
    addBikeToGarage: build.mutation<BackendSavedBike, GarageBikeCreateRequest>({
      query: (body) => ({
        url: '/api/v1/garage',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendSavedBike>,
      invalidatesTags: ['Garage'],
    }),
    getGarageCompatibleParts: build.query<
      { items: BackendProduct[]; meta: PaginationMeta | null },
      { page?: number; limit?: number; category_id?: string } | void
    >({
      query: (params) => `/api/v1/garage/compatible-parts${buildQueryString(params || undefined)}`,
      transformResponse: (res: ApiResponse<BackendProduct[]>) => {
        const { items, meta } = unwrapPaginatedEnvelope(res)
        return { items, meta }
      },
      providesTags: ['Garage', 'Products'],
    }),
    setPrimaryBike: build.mutation<BackendSavedBike, string>({
      query: (bikeId) => ({
        url: `/api/v1/garage/${encodeURIComponent(bikeId)}/primary`,
        method: 'PATCH',
      }),
      transformResponse: unwrapEnvelope<BackendSavedBike>,
      invalidatesTags: ['Garage'],
    }),
    removeBikeFromGarage: build.mutation<void, string>({
      query: (bikeId) => ({
        url: `/api/v1/garage/${encodeURIComponent(bikeId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Garage'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useListBikeBrandsQuery,
  useLazyListBikeBrandsQuery,
  useListModelsForBrandQuery,
  useLazyListModelsForBrandQuery,
  useListYearsForModelQuery,
  useLazyListYearsForModelQuery,
  useListVariantsForYearQuery,
  useLazyListVariantsForYearQuery,
  useCheckCompatibilityQuery,
  useLazyCheckCompatibilityQuery,
  useListGarageBikesQuery,
  useLazyListGarageBikesQuery,
  useAddBikeToGarageMutation,
  useGetGarageCompatiblePartsQuery,
  useLazyGetGarageCompatiblePartsQuery,
  useSetPrimaryBikeMutation,
  useRemoveBikeFromGarageMutation,
} = bikesApi
