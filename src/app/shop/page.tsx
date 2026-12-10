import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function ShopPage({
  searchParams,
}: {
  searchParams: { bikeBrand?: string; category?: string; q?: string }
}) {
  return (
    <StorefrontShell>
      <ProductCatalogClient
        initialBikeBrand={searchParams.bikeBrand || ''}
        initialCategory={searchParams.category || ''}
        initialSearch={searchParams.q || ''}
      />
    </StorefrontShell>
  )
}
