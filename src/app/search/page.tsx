import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'
import {
  getAllBikeBrands,
  getAllCategories,
  getAllPartBrands,
  getAllProducts,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q || ''
  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={query}
        products={getAllProducts()}
        categories={getAllCategories()}
        brands={getAllPartBrands()}
        bikeBrands={getAllBikeBrands()}
        title={query ? `Search Results for "${query}"` : 'Search Spare Parts'}
        initialSearch={query}
      />
    </StorefrontShell>
  )
}
