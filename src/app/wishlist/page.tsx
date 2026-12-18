import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { WishlistClient } from '@/components/product/WishlistClient'
import { fetchServerProducts } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function WishlistPage() {
  const products = await fetchServerProducts(100)

  return (
    <StorefrontShell>
      <WishlistClient products={products} />
    </StorefrontShell>
  )
}
