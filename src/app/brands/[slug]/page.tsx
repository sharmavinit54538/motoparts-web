import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PART_BRANDS } from '@/data/brands'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function BrandDetailPage({ params }: { params: { slug: string } }) {
  const brand = PART_BRANDS.find((b) => b.id === params.slug)
  return (
    <StorefrontShell>
      <ProductCatalogClient
        title={brand ? `${brand.name} Parts` : 'Brand Parts'}
        initialBrand={brand ? brand.id : ''}
      />
    </StorefrontShell>
  )
}
