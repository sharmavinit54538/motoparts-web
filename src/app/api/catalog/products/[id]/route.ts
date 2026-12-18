import { NextResponse } from 'next/server'
import { getProductById, getProductReviews } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const product = getProductById(params.id)
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }
  const reviews = getProductReviews(product.id)
  return NextResponse.json({ product, reviews })
}
