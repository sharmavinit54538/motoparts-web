import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'
import { getDb } from '@/lib/db'
import { Address } from '@/types'

export const dynamic = 'force-dynamic'

function loadAddresses(userId: string): Address[] {
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC')
    .all(userId) as Array<{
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
  return rows.map((a) => ({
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
}

export async function GET() {
  const user = getSessionUser()
  if (!user) return NextResponse.json({ addresses: [] })
  return NextResponse.json({ addresses: loadAddresses(user.id) })
}

export async function POST(req: Request) {
  const user = getSessionUser()
  if (!user) return NextResponse.json({ error: 'Please sign in to save addresses' }, { status: 401 })

  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const phone = String(body.phone || '').trim()
    const addressLine1 = String(body.addressLine1 || '').trim()
    const addressLine2 = body.addressLine2 ? String(body.addressLine2).trim() : null
    const city = String(body.city || '').trim()
    const state = String(body.state || '').trim()
    const pincode = String(body.pincode || '').trim()
    const type = (['home', 'work', 'other'].includes(body.type) ? body.type : 'home') as Address['type']

    if (!name || !phone || !addressLine1 || !city || !state || !/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ error: 'Complete address and 6-digit PIN code are required' }, { status: 400 })
    }

    const db = getDb()
    const existing = loadAddresses(user.id)
    const isDefault = existing.length === 0 || Boolean(body.isDefault)
    if (isDefault) {
      db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(user.id)
    }

    const id = `addr-${crypto.randomUUID()}`
    db.prepare(
      `INSERT INTO addresses (
        id, user_id, type, name, phone, address_line1, address_line2, city, state, pincode, is_default, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, user.id, type, name, phone, addressLine1, addressLine2, city, state, pincode, isDefault ? 1 : 0, new Date().toISOString())

    const list = loadAddresses(user.id)
    const address = list.find((a) => a.id === id)
    return NextResponse.json({ address, addresses: list })
  } catch {
    return NextResponse.json({ error: 'Failed to save address' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const user = getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const id = String(body.id || '')
  const db = getDb()
  db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(user.id)
  db.prepare('UPDATE addresses SET is_default = 1 WHERE user_id = ? AND id = ?').run(user.id, id)
  return NextResponse.json({ addresses: loadAddresses(user.id) })
}

export async function DELETE(req: Request) {
  const user = getSessionUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  const db = getDb()
  if (id) {
    db.prepare('DELETE FROM addresses WHERE user_id = ? AND id = ?').run(user.id, id)
  }
  return NextResponse.json({ addresses: loadAddresses(user.id) })
}
