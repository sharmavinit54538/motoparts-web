import { NextResponse } from 'next/server'
import { attachGuestCookie, getOrCreateOwnerId, getReadOwnerId } from '@/lib/auth-server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

function getIds(ownerId: string | null): string[] {
  if (!ownerId) return []
  const db = getDb()
  const rows = db
    .prepare('SELECT product_id FROM wishlists WHERE owner_id = ? ORDER BY created_at DESC')
    .all(ownerId) as Array<{ product_id: string }>
  return rows.map((r) => r.product_id)
}

export async function GET() {
  return NextResponse.json({ productIds: getIds(getReadOwnerId()) })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const productId = String(body.productId || '')
    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 })
    }
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()
    const exists = db
      .prepare('SELECT 1 FROM wishlists WHERE owner_id = ? AND product_id = ?')
      .get(ownerId, productId)

    let added = false
    if (exists) {
      db.prepare('DELETE FROM wishlists WHERE owner_id = ? AND product_id = ?').run(ownerId, productId)
    } else {
      db.prepare('INSERT INTO wishlists (owner_id, product_id, created_at) VALUES (?, ?, ?)').run(
        ownerId,
        productId,
        new Date().toISOString()
      )
      added = true
    }

    const res = NextResponse.json({ added, productIds: getIds(ownerId) })
    attachGuestCookie(res, newGuestId)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 })
  }
}

export async function DELETE() {
  const { ownerId, newGuestId } = getOrCreateOwnerId()
  const db = getDb()
  db.prepare('DELETE FROM wishlists WHERE owner_id = ?').run(ownerId)
  const res = NextResponse.json({ productIds: [] })
  attachGuestCookie(res, newGuestId)
  return res
}
