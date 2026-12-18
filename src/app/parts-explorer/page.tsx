import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PartsExplorerClient } from '@/components/product/PartsExplorerClient'
import { fetchServerProducts } from '@/lib/api/server-catalog'

export const revalidate = 30

export default async function PartsExplorerPage() {
  const products = await fetchServerProducts(100)
  return (
    <StorefrontShell>
      <PartsExplorerClient products={products} />
    </StorefrontShell>
  )
}
