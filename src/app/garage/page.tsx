import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { GarageClient } from '@/components/product/GarageClient'
import { fetchServerBikeBrands, fetchServerProducts } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function GaragePage() {
  const [bikeBrands, products] = await Promise.all([
    fetchServerBikeBrands(),
    fetchServerProducts(100),
  ])

  return (
    <StorefrontShell>
      <GarageClient bikeBrands={bikeBrands} products={products} />
    </StorefrontShell>
  )
}
