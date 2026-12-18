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

export default function CategoryDetailPage({ params }: { params: { slug: string } }) {
  const categories = getAllCategories()
  const category = categories.find((c) => c.slug === params.slug)
  if (!category) {
    notFound()
  }

  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={category.id}
        products={getAllProducts()}
        categories={categories}
        brands={getAllPartBrands()}
        bikeBrands={getAllBikeBrands()}
        title={category.name}
        initialCategory={category.id}
      />
    </StorefrontShell>
  )
}
