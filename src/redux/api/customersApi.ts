import {
  AddressCreateRequest,
  AddressUpdateRequest,
  BackendAddress,
  BackendCustomerProfile,
  CustomerProfileUpdateRequest,
  ServiceabilityCheckRequest,
  ServiceabilityCheckResponse,
} from '@/types/api'
import { baseApi, unwrapEnvelope } from './baseApi'

/**
 * Customers & Addresses endpoints (8 operations):
 * - POST /api/v1/addresses/validate-serviceability
 * - GET /api/v1/customers/me
 * - PATCH /api/v1/customers/me
 * - GET /api/v1/customers/me/addresses
 * - POST /api/v1/customers/me/addresses
 * - PATCH /api/v1/customers/me/addresses/{address_id}
 * - DELETE /api/v1/customers/me/addresses/{address_id}
 * - PATCH /api/v1/customers/me/addresses/{address_id}/default
 */
export const customersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    validateServiceability: build.mutation<ServiceabilityCheckResponse, ServiceabilityCheckRequest>({
      query: (body) => ({
        url: '/api/v1/addresses/validate-serviceability',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<ServiceabilityCheckResponse>,
    }),
    getCustomerProfile: build.query<BackendCustomerProfile, void>({
      query: () => '/api/v1/customers/me',
      transformResponse: unwrapEnvelope<BackendCustomerProfile>,
      providesTags: ['Profile'],
    }),
    updateCustomerProfile: build.mutation<BackendCustomerProfile, CustomerProfileUpdateRequest>({
      query: (body) => ({
        url: '/api/v1/customers/me',
        method: 'PATCH',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendCustomerProfile>,
      invalidatesTags: ['Profile', 'Auth'],
    }),
    listAddresses: build.query<BackendAddress[], void>({
      query: () => '/api/v1/customers/me/addresses',
      transformResponse: unwrapEnvelope<BackendAddress[]>,
      providesTags: ['Addresses'],
    }),
    createAddress: build.mutation<BackendAddress, AddressCreateRequest>({
      query: (body) => ({
        url: '/api/v1/customers/me/addresses',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendAddress>,
      invalidatesTags: ['Addresses'],
    }),
    updateAddress: build.mutation<BackendAddress, { addressId: string; data: AddressUpdateRequest }>({
      query: ({ addressId, data }) => ({
        url: `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: unwrapEnvelope<BackendAddress>,
      invalidatesTags: ['Addresses'],
    }),
    deleteAddress: build.mutation<void, string>({
      query: (addressId) => ({
        url: `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Addresses'],
    }),
    setDefaultAddress: build.mutation<BackendAddress, string>({
      query: (addressId) => ({
        url: `/api/v1/customers/me/addresses/${encodeURIComponent(addressId)}/default`,
        method: 'PATCH',
      }),
      transformResponse: unwrapEnvelope<BackendAddress>,
      invalidatesTags: ['Addresses'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useValidateServiceabilityMutation,
  useGetCustomerProfileQuery,
  useLazyGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
  useListAddressesQuery,
  useLazyListAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} = customersApi
