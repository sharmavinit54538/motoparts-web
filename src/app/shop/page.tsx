import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'
import {
  getAllBikeBrands,
  getAllCategories,
  getAllPartBrands,
  getAllProducts,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

const VALID_TYPES = new Set(['all', 'oem', 'aftermarket'])
const VALID_SORTS = new Set(['featured', 'price-asc', 'price-desc', 'rating', 'newest'])

export default function ShopPage({
  searchParams,
}: {
  searchParams: {
    bikeBrand?: string
    bikeModel?: string
    category?: string
    brand?: string
    type?: string
    sort?: string
    q?: string
  }
}) {
  const initialBikeBrand = searchParams.bikeBrand || ''
  const initialBikeModel = searchParams.bikeModel || ''
  const initialCategory = searchParams.category || ''
  const initialBrand = searchParams.brand || ''
  const initialSearch = searchParams.q || ''
  const initialType = VALID_TYPES.has(searchParams.type || '')
    ? (searchParams.type as 'all' | 'oem' | 'aftermarket')
    : 'all'
  const initialSort = VALID_SORTS.has(searchParams.sort || '')
    ? (searchParams.sort as 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest')
    : 'featured'

  const title =
    initialType === 'oem'
      ? 'Genuine OEM Spare Parts'
      : initialType === 'aftermarket'
      ? 'Aftermarket Performance Parts'
      : initialSort === 'newest'
      ? 'New Arrivals'
      : 'All Motorcycle Spare Parts'

  const filterKey = `${initialBikeBrand}|${initialBikeModel}|${initialCategory}|${initialBrand}|${initialType}|${initialSort}|${initialSearch}`

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={filterKey}
        products={getAllProducts()}
        categories={getAllCategories()}
        brands={getAllPartBrands()}
        bikeBrands={getAllBikeBrands()}
        title={title}
        initialBikeBrand={initialBikeBrand}
        initialBikeModel={initialBikeModel}
        initialCategory={initialCategory}
        initialBrand={initialBrand}
        initialType={initialType}
        initialSort={initialSort}
        initialSearch={initialSearch}
      />
    </StorefrontShell>
  )
}
