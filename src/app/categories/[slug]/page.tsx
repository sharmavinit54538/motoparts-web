import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CATEGORIES } from '@/data/categories'
import { ProductCatalogClient } from '@/components/product/ProductCatalogClient'

export default function CategoryDetailPage({ params }: { params: { slug: string } }) {
  const category = CATEGORIES.find((c) => c.slug === params.slug)
  if (!category) {
    notFound()
  }
  return (
    <StorefrontShell>
      <ProductCatalogClient
        key={category.id}
        title={category.name}
        initialCategory={category.id}
      />
    </StorefrontShell>
  )
}
