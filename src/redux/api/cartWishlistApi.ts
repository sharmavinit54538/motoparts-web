import {
  AddToCartRequest,
  ApiResponse,
  ApplyCouponRequest,
  BackendCart,
  BackendWishlistItem,
  UpdateCartItemRequest,
} from '@/types/api'
import { baseApi, unwrapEnvelope } from './baseApi'

/**
 * Shopping Cart & Wishlist endpoints (14 operations):
 * - GET /api/v1/cart
 * - DELETE /api/v1/cart
 * - POST /api/v1/cart/items
 * - PATCH /api/v1/cart/items/{product_id}
 * - DELETE /api/v1/cart/items/{product_id}
 * - POST /api/v1/cart/items/{product_id}/save-for-later
 * - POST /api/v1/cart/saved-for-later/{product_id}/move-to-cart
 * - POST /api/v1/cart/coupon
 * - DELETE /api/v1/cart/coupon
 * - GET /api/v1/wishlist
 * - GET /api/v1/wishlist/check/{product_id}
 * - POST /api/v1/wishlist/items
 * - DELETE /api/v1/wishlist/items/{product_id}
 * - POST /api/v1/wishlist/items/{product_id}/move-to-cart
 */
export const cartWishlistApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<BackendCart, void>({
      query: () => '/api/v1/cart',
      transformResponse: unwrapEnvelope<BackendCart>,
      providesTags: ['Cart'],
    }),
    clearCart: build.mutation<BackendCart, void>({
      query: () => ({
        url: '/api/v1/cart',
        method: 'DELETE',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    addToCart: build.mutation<BackendCart, AddToCartRequest>({
      query: (body) => ({
        url: '/api/v1/cart/items',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: build.mutation<BackendCart, UpdateCartItemRequest>({
      query: ({ product_id, quantity }) => ({
        url: `/api/v1/cart/items/${encodeURIComponent(product_id)}`,
        method: 'PATCH',
        body: { quantity },
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: build.mutation<BackendCart, string>({
      query: (productId) => ({
        url: `/api/v1/cart/items/${encodeURIComponent(productId)}`,
        method: 'DELETE',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    saveForLater: build.mutation<BackendCart, string>({
      query: (productId) => ({
        url: `/api/v1/cart/items/${encodeURIComponent(productId)}/save-for-later`,
        method: 'POST',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    moveSavedToCart: build.mutation<BackendCart, string>({
      query: (productId) => ({
        url: `/api/v1/cart/saved-for-later/${encodeURIComponent(productId)}/move-to-cart`,
        method: 'POST',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    applyCoupon: build.mutation<BackendCart, ApplyCouponRequest>({
      query: (body) => ({
        url: '/api/v1/cart/coupon',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    removeCoupon: build.mutation<BackendCart, void>({
      query: () => ({
        url: '/api/v1/cart/coupon',
        method: 'DELETE',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Cart'],
    }),
    getWishlist: build.query<BackendWishlistItem[], void>({
      query: () => '/api/v1/wishlist',
      transformResponse: unwrapEnvelope<BackendWishlistItem[]>,
      providesTags: ['Wishlist'],
    }),
    checkWishlistStatus: build.query<{ is_wishlisted: boolean }, string>({
      query: (productId) => `/api/v1/wishlist/check/${encodeURIComponent(productId)}`,
      transformResponse: unwrapEnvelope<{ is_wishlisted: boolean }>,
      providesTags: (_res, _err, id) => [{ type: 'Wishlist', id }],
    }),
    addToWishlist: build.mutation<BackendWishlistItem, { product_id: string }>({
      query: (body) => ({
        url: '/api/v1/wishlist/items',
        method: 'POST',
        body,
      }),
      transformResponse: unwrapEnvelope<BackendWishlistItem>,
      invalidatesTags: ['Wishlist'],
    }),
    removeFromWishlist: build.mutation<ApiResponse<null>, string>({
      query: (productId) => ({
        url: `/api/v1/wishlist/items/${encodeURIComponent(productId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Wishlist'],
    }),
    moveWishlistToCart: build.mutation<BackendCart, string>({
      query: (productId) => ({
        url: `/api/v1/wishlist/items/${encodeURIComponent(productId)}/move-to-cart`,
        method: 'POST',
      }),
      transformResponse: unwrapEnvelope<BackendCart>,
      invalidatesTags: ['Wishlist', 'Cart'],
    }),
  }),
  overrideExisting: false,
})

export const {
  useGetCartQuery,
  useLazyGetCartQuery,
  useClearCartMutation,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useSaveForLaterMutation,
  useMoveSavedToCartMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
  useGetWishlistQuery,
  useLazyGetWishlistQuery,
  useCheckWishlistStatusQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useMoveWishlistToCartMutation,
} = cartWishlistApi
