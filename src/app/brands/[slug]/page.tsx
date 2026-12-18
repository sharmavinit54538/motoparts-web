import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PART_BRANDS } from '@/data/brands'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function BrandDetailPage({ params }: { params: { slug: string } }) {
  const brand = PART_BRANDS.find((b) => b.id === params.slug)
  if (!brand) {
    notFound()
  }
  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={brand.id}
        title={`${brand.name} Parts`}
        initialBrand={brand.id}
      />
    </StorefrontShell>
  )
}
