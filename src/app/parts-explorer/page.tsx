import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PartsExplorerClient } from '@/components/product/PartsExplorerClient'
import { getAllProducts } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function PartsExplorerPage() {
  const products = getAllProducts()
  return (
    <StorefrontShell>
      <PartsExplorerClient products={products} />
    </StorefrontShell>
  )
}
