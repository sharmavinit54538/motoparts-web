import { NextResponse } from 'next/server'
import { getAllProducts } from '@/lib/catalog-server'
import { matchesCategory } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const q = (searchParams.get('q') || '').trim().toLowerCase()
  const category = searchParams.get('category') || ''
  const brand = searchParams.get('brand') || ''
  const bikeBrand = searchParams.get('bikeBrand') || ''
  const bikeModel = searchParams.get('bikeModel') || ''
  const type = searchParams.get('type') || 'all'
  const sort = searchParams.get('sort') || 'featured'
  const inStockOnly = searchParams.get('inStockOnly') === 'true'
  const minRating = Number(searchParams.get('minRating') || 0)
  const minPrice = Number(searchParams.get('minPrice') || 0)
  const maxPrice = Number(searchParams.get('maxPrice') || Number.MAX_SAFE_INTEGER)

  let list = getAllProducts()

  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.oemPartNumber && p.oemPartNumber.toLowerCase().includes(q)) ||
        p.compatibleBikes.some((b) => `${b.brandName} ${b.modelName}`.toLowerCase().includes(q))
    )
  }
  if (category) list = list.filter((p) => matchesCategory(p, category))
  if (brand) list = list.filter((p) => p.brandId === brand)
  if (bikeBrand) {
    list = list.filter((p) =>
      p.compatibleBikes.some((b) => b.brandId === bikeBrand && (!bikeModel || b.modelId === bikeModel))
    )
  }
  if (type === 'oem') list = list.filter((p) => p.isOEM)
  if (type === 'aftermarket') list = list.filter((p) => !p.isOEM)
  if (inStockOnly) list = list.filter((p) => p.stock > 0)
  if (minRating > 0) list = list.filter((p) => p.rating >= minRating)
  list = list.filter((p) => p.price >= minPrice && p.price <= maxPrice)

  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
  else if (sort === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew))

  return NextResponse.json({ products: list, total: list.length })
}
