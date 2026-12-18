import { NextResponse } from 'next/server'
import { getAllBikeBrands } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ bikeBrands: getAllBikeBrands() })
}
