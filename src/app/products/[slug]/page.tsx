import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductDetailClient } from '@/components/product/ProductDetailClient'
import {
  fetchServerBikeBrands,
  fetchServerProductByIdOrSlug,
  fetchServerProductReviews,
  fetchServerRelatedProducts,
} from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await fetchServerProductByIdOrSlug(params.slug)
  if (!product) {
    notFound()
  }

  const [related, bikeBrands, reviews] = await Promise.all([
    fetchServerRelatedProducts(product.id, 4),
    fetchServerBikeBrands(),
    fetchServerProductReviews(product.id),
  ])

  return (
    <StorefrontShell>
      <ProductDetailClient
        product={product}
        related={related}
        bikeBrands={bikeBrands}
        initialReviews={reviews}
      />
    </StorefrontShell>
  )
}
