import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q || ''
  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={query}
        title={query ? `Search Results for "${query}"` : 'Search Spare Parts'}
        initialSearch={query}
      />
    </StorefrontShell>
  )
}
