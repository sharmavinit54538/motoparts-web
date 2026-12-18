import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'
import { mapOrderRow } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = getSessionUser()
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  const db = getDb()
  const orderRows = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC')
    .all() as unknown as Parameters<typeof mapOrderRow>[0][]
  const orders = orderRows.map(mapOrderRow)

  const totalProducts = (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number }).count
  const lowStock = (
    db.prepare('SELECT COUNT(*) AS count FROM products WHERE stock > 0 AND stock < 10').get() as { count: number }
  ).count
  const outOfStock = (db.prepare('SELECT COUNT(*) AS count FROM products WHERE stock <= 0').get() as { count: number }).count
  const totalCustomers = (
    db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'").get() as { count: number }
  ).count
  const returnsCount = (db.prepare('SELECT COUNT(*) AS count FROM returns').get() as { count: number }).count
  const reviewsCount = (db.prepare('SELECT COUNT(*) AS count FROM reviews').get() as { count: number }).count

  const validOrders = orders.filter((o) => o.status !== 'cancelled')
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0)
  const pendingOrders = orders.filter((o) => ['pending', 'confirmed', 'processing'].includes(o.status)).length
  const avgOrderValue = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0

  // Group real orders by month (YYYY-MM)
  const monthMap = new Map<string, { month: string; revenue: number; orders: number }>()
  for (const o of validOrders) {
    const d = new Date(o.createdAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'Asia/Kolkata' })
    const entry = monthMap.get(key) || { month: label, revenue: 0, orders: 0 }
    entry.revenue += o.total
    entry.orders += 1
    monthMap.set(key, entry)
  }

  const analytics = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v)

  return NextResponse.json({
    kpis: {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers,
      totalProducts,
      pendingOrders,
      lowStock,
      outOfStock,
      returnsCount,
      avgOrderValue,
      reviewsCount,
    },
    analytics,
    recentOrders: orders.slice(0, 8),
  })
}
