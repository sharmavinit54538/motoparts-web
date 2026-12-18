import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'
import { getProductReviews } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const productId = searchParams.get('productId') || undefined
  return NextResponse.json({ reviews: getProductReviews(productId) })
}

export async function POST(req: Request) {
  const user = getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to submit a review' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const productId = String(body.productId || '')
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))))
    const title = String(body.title || '').trim()
    const comment = String(body.comment || '').trim()

    if (!productId || title.length < 3 || comment.length < 5) {
      return NextResponse.json({ error: 'Please provide a title and review comment' }, { status: 400 })
    }

    const db = getDb()
    const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(productId)
    if (!prod) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const hasOrdered = db
      .prepare('SELECT items_json FROM orders WHERE user_id = ?')
      .all(user.id) as Array<{ items_json: string }>
    const verified = hasOrdered.some((o) =>
      (JSON.parse(o.items_json) as Array<{ productId: string }>).some((i) => i.productId === productId)
    )

    const id = `rev-${crypto.randomUUID()}`
    db.exec('BEGIN')
    try {
      db.prepare(
        'INSERT INTO reviews (id, product_id, user_id, user_name, rating, title, comment, verified, helpful, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
      ).run(id, productId, user.id, user.name, rating, title, comment, verified ? 1 : 0, new Date().toISOString())

      const agg = db
        .prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avgRating FROM reviews WHERE product_id = ?')
        .get(productId) as { cnt: number; avgRating: number }
      db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
        Math.round(agg.avgRating * 10) / 10,
        agg.cnt,
        productId
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }

    return NextResponse.json({ reviews: getProductReviews(productId) })
  } catch {
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
