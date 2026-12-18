import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { HomeClient } from '@/components/home/HomeClient'
import {
  getAllCategories,
  getAllPartBrands,
  getAllProducts,
  getProductReviews,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  const products = getAllProducts()
  const categories = getAllCategories()
  const brands = getAllPartBrands()
  const reviews = getProductReviews()
  const topReview = reviews.find((r) => r.rating >= 4) || reviews[0] || null

  return (
    <StorefrontShell>
      <HomeClient
        products={products}
        categories={categories}
        brands={brands}
        topReview={topReview}
      />
    </StorefrontShell>
  )
}
