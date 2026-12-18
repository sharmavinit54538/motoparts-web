import { NextResponse } from 'next/server'
import { getReadOwnerId, getSessionUser } from '@/lib/auth-server'
import { getDb } from '@/lib/db'
import { ReturnRequest } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ownerId = getReadOwnerId()
  if (!ownerId) return NextResponse.json({ returns: [] })
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM returns WHERE user_id = ? ORDER BY created_at DESC')
    .all(ownerId) as Array<{
    id: string
    order_id: string
    user_id: string
    customer_name: string
    reason: string
    status: ReturnRequest['status']
    amount: number
    created_at: string
  }>
  return NextResponse.json({
    returns: rows.map((r) => ({
      id: r.id,
      orderId: r.order_id,
      userId: r.user_id,
      customerName: r.customer_name,
      reason: r.reason,
      status: r.status,
      amount: r.amount,
      createdAt: r.created_at,
    })),
  })
}

export async function POST(req: Request) {
  const ownerId = getReadOwnerId()
  const user = getSessionUser()
  if (!ownerId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const orderId = String(body.orderId || '').trim()
    const reason = String(body.reason || '').trim()
    if (!orderId || reason.length < 5) {
      return NextResponse.json({ error: 'Order ID and return reason are required' }, { status: 400 })
    }

    const db = getDb()
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
      | { id: string; user_id: string; total: number; status: string; shipping_address_json: string }
      | undefined
    if (!order || (order.user_id !== ownerId && user?.role !== 'admin')) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    const addr = JSON.parse(order.shipping_address_json) as { name?: string }
    const id = `RET-${orderId}`
    const existing = db.prepare('SELECT id FROM returns WHERE id = ?').get(id)
    if (existing) {
      return NextResponse.json({ error: 'A return request already exists for this order' }, { status: 409 })
    }

    db.exec('BEGIN')
    try {
      db.prepare(
        'INSERT INTO returns (id, order_id, user_id, customer_name, reason, status, amount, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        id,
        orderId,
        order.user_id,
        user?.name || addr.name || 'Customer',
        reason,
        'requested',
        order.total,
        new Date().toISOString()
      )
      db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
        'returned',
        new Date().toISOString(),
        orderId
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    return NextResponse.json({ ok: true, id })
  } catch {
    return NextResponse.json({ error: 'Failed to submit return request' }, { status: 500 })
  }
}
