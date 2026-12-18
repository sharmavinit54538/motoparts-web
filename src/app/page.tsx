import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { HomeClient } from '@/components/home/HomeClient'
import {
  fetchServerBrands,
  fetchServerCategories,
  fetchServerProductReviews,
  fetchServerProducts,
} from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [products, categories, brands] = await Promise.all([
    fetchServerProducts(100),
    fetchServerCategories(),
    fetchServerBrands(),
  ])
  const featuredTarget = products.find((p) => p.reviewCount > 0) || products[0]
  const reviews = featuredTarget ? await fetchServerProductReviews(featuredTarget.id) : []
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
