import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { WishlistClient } from '@/components/product/WishlistClient'
import { getAllProducts } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function WishlistPage() {
  return (
    <StorefrontShell>
      <WishlistClient products={getAllProducts()} />
    </StorefrontShell>
  )
}
