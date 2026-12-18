import { NextResponse } from 'next/server'
import { getActiveCoupons, getAllProducts } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const coupons = getActiveCoupons()
  const products = getAllProducts().filter((p) => p.discount >= 10)
  return NextResponse.json({ coupons, products })
}
