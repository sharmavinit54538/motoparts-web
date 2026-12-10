import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CATEGORIES } from '@/data/categories'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function CategoryDetailPage({ params }: { params: { slug: string } }) {
  const category = CATEGORIES.find((c) => c.slug === params.slug)
  return (
    <StorefrontShell>
      <ProductCatalogClient
        title={category ? category.name : 'Category Parts'}
        initialCategory={category ? category.id : ''}
      />
    </StorefrontShell>
  )
}
