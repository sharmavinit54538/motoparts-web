import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { GarageClient } from '@/components/product/GarageClient'
import { getAllBikeBrands, getAllProducts } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function GaragePage() {
  return (
    <StorefrontShell>
      <GarageClient bikeBrands={getAllBikeBrands()} products={getAllProducts()} />
    </StorefrontShell>
  )
}
