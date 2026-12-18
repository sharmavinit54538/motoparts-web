import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'
import {
  fetchServerBikeBrands,
  fetchServerBrands,
  fetchServerCategories,
  fetchServerProducts,
} from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q || ''
  const [products, categories, brands, bikeBrands] = await Promise.all([
    fetchServerProducts(100),
    fetchServerCategories(),
    fetchServerBrands(),
    fetchServerBikeBrands(),
  ])

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={query}
        products={products}
        categories={categories}
        brands={brands}
        bikeBrands={bikeBrands}
        title={query ? `Search Results for "${query}"` : 'Search Spare Parts'}
        initialSearch={query}
      />
    </StorefrontShell>
  )
}
