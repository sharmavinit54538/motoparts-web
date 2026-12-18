import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'
import {
  fetchServerBikeBrands,
  fetchServerBrands,
  fetchServerCategories,
  fetchServerProducts,
} from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function CategoryDetailPage({ params }: { params: { slug: string } }) {
  const [categories, products, brands, bikeBrands] = await Promise.all([
    fetchServerCategories(),
    fetchServerProducts(100),
    fetchServerBrands(),
    fetchServerBikeBrands(),
  ])
  const category = categories.find((c) => c.slug === params.slug || c.id === params.slug)
  if (!category) {
    notFound()
  }

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={category.id}
        products={products}
        categories={categories}
        brands={brands}
        bikeBrands={bikeBrands}
        title={category.name}
        initialCategory={category.id}
      />
    </StorefrontShell>
  )
}
