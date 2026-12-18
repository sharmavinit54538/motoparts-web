import { Product } from '@/types'

/**
 * Matches a product against a catalog category or virtual collection slug/id.
 */
export function matchesCategory(product: Product, categoryId: string): boolean {
  if (!categoryId) return true
  if (categoryId === 'genuine-oem') return product.isOEM
  if (categoryId === 'aftermarket-parts') return !product.isOEM
  if (categoryId === 'oil-filters') {
    return product.categoryId === 'engine-parts' || product.name.toLowerCase().includes('oil filter')
  }
  if (categoryId === 'spark-plugs') {
    return product.name.toLowerCase().includes('spark plug') || product.categoryId === 'electrical-parts'
  }
  if (categoryId === 'cables-controls') {
    return product.categoryId === 'clutch-parts' || product.categoryId === 'brake-parts'
  }
  if (categoryId === 'mirrors') {
    return product.name.toLowerCase().includes('mirror') || product.categoryId === 'riding-accessories'
  }
  return product.categoryId === categoryId
}
