import { NextResponse } from 'next/server'
import { getReadOwnerId, getSessionUser } from '@/lib/auth-server'
import { mapOrderRow } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const ownerId = getReadOwnerId()
  const user = getSessionUser()
  const db = getDb()
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id) as
    | (Parameters<typeof mapOrderRow>[0])
    | undefined

  if (!row) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }
  if (row.user_id !== ownerId && user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  return NextResponse.json({ order: mapOrderRow(row) })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ownerId = getReadOwnerId()
  const user = getSessionUser()
  const db = getDb()
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id) as
    | (Parameters<typeof mapOrderRow>[0])
    | undefined

  if (!row) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (row.user_id !== ownerId && user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await req.json()
  if (body.action === 'cancel') {
    if (['shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].includes(row.status)) {
      return NextResponse.json({ error: `Cannot cancel order in ${row.status} status` }, { status: 400 })
    }
    const items = JSON.parse(row.items_json) as Array<{ productId: string; quantity: number }>
    db.exec('BEGIN')
    try {
      for (const item of items) {
        db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(item.quantity, item.productId)
      }
      const nextStatus = 'cancelled'
      const paymentStatus = row.payment_status === 'paid' ? 'refunded' : row.payment_status
      db.prepare('UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ?').run(
        nextStatus,
        paymentStatus,
        new Date().toISOString(),
        row.id
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id) as Parameters<typeof mapOrderRow>[0]
    return NextResponse.json({ order: mapOrderRow(updated) })
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
}
