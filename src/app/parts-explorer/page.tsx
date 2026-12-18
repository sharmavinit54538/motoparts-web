import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PartsExplorerClient } from '@/components/product/PartsExplorerClient'
import { fetchServerProducts } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function PartsExplorerPage() {
  const products = await fetchServerProducts(100)
  return (
    <StorefrontShell>
      <PartsExplorerClient products={products} />
    </StorefrontShell>
  )
}
