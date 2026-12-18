import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'
import {
  getAllBikeBrands,
  getAllCategories,
  getAllPartBrands,
  getAllProducts,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function BrandDetailPage({ params }: { params: { slug: string } }) {
  const brands = getAllPartBrands()
  const brand = brands.find((b) => b.id === params.slug)
  if (!brand) {
    notFound()
  }

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={brand.id}
        products={getAllProducts()}
        categories={getAllCategories()}
        brands={brands}
        bikeBrands={getAllBikeBrands()}
        title={`${brand.name} Parts`}
        initialBrand={brand.id}
      />
    </StorefrontShell>
  )
}
