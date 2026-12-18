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

export default async function BrandDetailPage({ params }: { params: { slug: string } }) {
  const [brands, products, categories, bikeBrands] = await Promise.all([
    fetchServerBrands(),
    fetchServerProducts(100),
    fetchServerCategories(),
    fetchServerBikeBrands(),
  ])
  const brand = brands.find((b) => b.slug === params.slug || b.id === params.slug)
  if (!brand) {
    notFound()
  }

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={brand.id}
        products={products}
        categories={categories}
        brands={brands}
        bikeBrands={bikeBrands}
        title={`${brand.name} Parts`}
        initialBrand={brand.id}
      />
    </StorefrontShell>
  )
}
