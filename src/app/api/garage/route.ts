import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { attachGuestCookie, getOrCreateOwnerId, getReadOwnerId } from '@/lib/auth-server'
import { getDb } from '@/lib/db'
import { SavedBike } from '@/types'

export const dynamic = 'force-dynamic'

function loadBikes(ownerId: string | null): SavedBike[] {
  if (!ownerId) return []
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM garage_bikes WHERE owner_id = ? ORDER BY is_primary DESC, added_at DESC')
    .all(ownerId) as Array<{
    id: string
    owner_id: string
    brand_id: string
    brand_name: string
    model_id: string
    model_name: string
    year_id: string
    year: number
    variant_id: string
    variant_name: string
    is_primary: number
    added_at: string
  }>
  return rows.map((r) => ({
    id: r.id,
    userId: r.owner_id,
    brandId: r.brand_id,
    brandName: r.brand_name,
    modelId: r.model_id,
    modelName: r.model_name,
    yearId: r.year_id,
    year: r.year,
    variantId: r.variant_id,
    variantName: r.variant_name,
    isPrimary: Boolean(r.is_primary),
    addedAt: new Date(r.added_at),
  }))
}

export async function GET() {
  return NextResponse.json({ bikes: loadBikes(getReadOwnerId()) })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()

    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM garage_bikes WHERE owner_id = ?')
      .get(ownerId) as { count: number }
    const isPrimary = countRow.count === 0 || Boolean(body.isPrimary)

    if (isPrimary) {
      db.prepare('UPDATE garage_bikes SET is_primary = 0 WHERE owner_id = ?').run(ownerId)
    }

    const id = `bike-${crypto.randomUUID()}`
    db.prepare(
      `INSERT INTO garage_bikes (
        id, owner_id, brand_id, brand_name, model_id, model_name,
        year_id, year, variant_id, variant_name, is_primary, added_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      ownerId,
      String(body.brandId || ''),
      String(body.brandName || ''),
      String(body.modelId || ''),
      String(body.modelName || ''),
      String(body.yearId || ''),
      Number(body.year || 2024),
      String(body.variantId || ''),
      String(body.variantName || ''),
      isPrimary ? 1 : 0,
      new Date().toISOString()
    )

    const res = NextResponse.json({ bikes: loadBikes(ownerId) })
    attachGuestCookie(res, newGuestId)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to save motorcycle' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const id = String(body.id || '')
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()
    db.prepare('UPDATE garage_bikes SET is_primary = 0 WHERE owner_id = ?').run(ownerId)
    db.prepare('UPDATE garage_bikes SET is_primary = 1 WHERE owner_id = ? AND id = ?').run(ownerId, id)
    const res = NextResponse.json({ bikes: loadBikes(ownerId) })
    attachGuestCookie(res, newGuestId)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to update primary bike' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  const { ownerId, newGuestId } = getOrCreateOwnerId()
  const db = getDb()
  if (id) {
    db.prepare('DELETE FROM garage_bikes WHERE owner_id = ? AND id = ?').run(ownerId, id)
    const remaining = loadBikes(ownerId)
    if (remaining.length > 0 && !remaining.some((b) => b.isPrimary)) {
      db.prepare('UPDATE garage_bikes SET is_primary = 1 WHERE id = ?').run(remaining[0].id)
    }
  }
  const res = NextResponse.json({ bikes: loadBikes(ownerId) })
  attachGuestCookie(res, newGuestId)
  return res
}
