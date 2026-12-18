import { Category, Product } from '@/types'

/**
 * Matches a product against a catalog category UUID, slug, or virtual collection slug/id.
 */
export function matchesCategory(
  product: Product,
  categoryIdOrSlug: string,
  categories?: Category[]
): boolean {
  if (!categoryIdOrSlug) return true
  if (categoryIdOrSlug === 'genuine-oem') return product.isOEM
  if (categoryIdOrSlug === 'aftermarket-parts') return !product.isOEM
  if (product.categoryId === categoryIdOrSlug || product.subcategoryId === categoryIdOrSlug) {
    return true
  }

  const matchedCat = categories?.find(
    (c) => c.id === categoryIdOrSlug || c.slug === categoryIdOrSlug
  )
  if (matchedCat) {
    if (product.categoryId === matchedCat.id || product.subcategoryId === matchedCat.id) {
      return true
    }
    if (matchedCat.subcategories?.some((sc) => sc.id === product.categoryId || sc.id === product.subcategoryId)) {
      return true
    }
  }

  const slug = matchedCat?.slug || categoryIdOrSlug
  if (slug === 'oil-filters') {
    return product.name.toLowerCase().includes('oil filter')
  }
  if (slug === 'spark-plugs') {
    return product.name.toLowerCase().includes('spark plug')
  }
  if (slug === 'cables-controls') {
    return (
      product.categoryName.toLowerCase().includes('clutch') ||
      product.categoryName.toLowerCase().includes('brake')
    )
  }
  if (slug === 'mirrors') {
    return (
      product.name.toLowerCase().includes('mirror') ||
      product.categoryName.toLowerCase().includes('accessor')
    )
  }
  return false
}
