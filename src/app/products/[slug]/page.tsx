import { notFound } from 'next/navigation'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductDetailClient } from '@/components/product/ProductDetailClient'
import {
  getAllBikeBrands,
  getAllProducts,
  getProductById,
  getProductReviews,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = getProductById(params.slug)
  if (!product) {
    notFound()
  }

  const allProducts = getAllProducts()
  const related = allProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4)
  const bikeBrands = getAllBikeBrands()
  const reviews = getProductReviews(product.id)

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
