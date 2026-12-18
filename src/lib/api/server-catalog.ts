import { BikeBrand, Brand, Category, Coupon, Product, ProductReview, StoreSettings } from '@/types'
import {
  ApiResponse,
  BackendBikeBrand,
  BackendBrand,
  BackendCategory,
  BackendOffer,
  BackendProduct,
  BackendReview,
} from '@/types/api'
import { API_V1_BASE_URL } from './config'
import {
  DEFAULT_STORE_SETTINGS,
  mapBikeBrand,
  mapBrand,
  mapCategory,
  mapOffer,
  mapProduct,
  mapPublicSettings,
  mapReview,
} from './mappers'

async function fetchBackendJson<T>(path: string, revalidateSeconds = 30): Promise<T | null> {
  try {
    const res = await fetch(`${API_V1_BASE_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
    })
    if (!res.ok) return null
    const json = (await res.json()) as ApiResponse<T>
    return json?.data ?? null
  } catch {
    return null
  }
}

export async function fetchServerProducts(limit = 100): Promise<Product[]> {
  const data = await fetchBackendJson<BackendProduct[]>(`/products?page=1&limit=${limit}`)
  return Array.isArray(data) ? data.map(mapProduct) : []
}

export async function fetchServerProductByIdOrSlug(identifier: string): Promise<Product | null> {
  const data = await fetchBackendJson<BackendProduct>(`/products/${encodeURIComponent(identifier)}`)
  if (data) return mapProduct(data)
  const bySlug = await fetchBackendJson<BackendProduct>(`/products/slug/${encodeURIComponent(identifier)}`)
  return bySlug ? mapProduct(bySlug) : null
}

export async function fetchServerRelatedProducts(productId: string, limit = 4): Promise<Product[]> {
  const data = await fetchBackendJson<BackendProduct[]>(`/products/${encodeURIComponent(productId)}/related?limit=${limit}`)
  return Array.isArray(data) ? data.map(mapProduct) : []
}

export async function fetchServerCategories(): Promise<Category[]> {
  const data = await fetchBackendJson<BackendCategory[]>('/categories?include_subcategories=true')
  return Array.isArray(data) ? data.map(mapCategory) : []
}

export async function fetchServerBrands(): Promise<Brand[]> {
  const data = await fetchBackendJson<BackendBrand[]>('/brands?page=1&limit=100')
  return Array.isArray(data) ? data.map(mapBrand) : []
}

export async function fetchServerBikeBrands(): Promise<BikeBrand[]> {
  const data = await fetchBackendJson<BackendBikeBrand[]>('/bike-brands?include_hierarchy=true')
  return Array.isArray(data) ? data.map(mapBikeBrand) : []
}

export async function fetchServerProductReviews(productId: string): Promise<ProductReview[]> {
  const data = await fetchBackendJson<BackendReview[]>(`/products/${encodeURIComponent(productId)}/reviews?page=1&limit=20`)
  return Array.isArray(data) ? data.map(mapReview) : []
}

export async function fetchServerPublicOffers(): Promise<Coupon[]> {
  const data = await fetchBackendJson<BackendOffer[]>('/offers')
  return Array.isArray(data) ? data.map(mapOffer) : []
}

export async function fetchServerPublicSettings(): Promise<StoreSettings> {
  const data = await fetchBackendJson<Record<string, unknown>>('/settings/public')
  return data ? mapPublicSettings(data) : DEFAULT_STORE_SETTINGS
}
