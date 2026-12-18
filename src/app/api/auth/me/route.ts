import { NextResponse } from 'next/server'
import { getSessionUser, hasAnyAdminUser } from '@/lib/auth-server'
import { getDb } from '@/lib/db'
import { mapOrderRow } from '@/lib/catalog-server'
import { Address } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = getSessionUser()
  const hasAdmin = hasAnyAdminUser()
  if (!user) {
    return NextResponse.json({ user: null, hasAdmin, addresses: [], orders: [] })
  }

  const db = getDb()
  const addrRows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC')
    .all(user.id) as Array<{
    id: string
    user_id: string
    type: 'home' | 'work' | 'other'
    name: string
    phone: string
    address_line1: string
    address_line2: string | null
    city: string
    state: string
    pincode: string
    is_default: number
  }>

  const addresses: Address[] = addrRows.map((a) => ({
    id: a.id,
    userId: a.user_id,
    type: a.type,
    name: a.name,
    phone: a.phone,
    addressLine1: a.address_line1,
    addressLine2: a.address_line2 ?? undefined,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
    isDefault: Boolean(a.is_default),
  }))

  const orderRows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as unknown as Parameters<typeof mapOrderRow>[0][]

  return NextResponse.json({
    user,
    hasAdmin,
    addresses,
    orders: orderRows.map(mapOrderRow),
  })
}
