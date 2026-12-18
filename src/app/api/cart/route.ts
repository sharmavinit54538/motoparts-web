import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { attachGuestCookie, getOrCreateOwnerId, getReadOwnerId } from '@/lib/auth-server'
import { getProductById, getStoreSettings } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'
import { CartItem, Product } from '@/types'

export const dynamic = 'force-dynamic'

function loadCartPayload(ownerId: string | null) {
  const settings = getStoreSettings()
  if (!ownerId) {
    return {
      items: [] as CartItem[],
      savedForLater: [] as Product[],
      couponCode: null as string | null,
      freeShippingThreshold: settings.freeShippingThreshold,
      totals: { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0, itemCount: 0 },
    }
  }

  const db = getDb()
  const rows = db
    .prepare('SELECT id, product_id, quantity, saved_for_later, added_at FROM cart_items WHERE owner_id = ? ORDER BY added_at ASC')
    .all(ownerId) as Array<{
    id: string
    product_id: string
    quantity: number
    saved_for_later: number
    added_at: string
  }>

  const items: CartItem[] = []
  const savedForLater: Product[] = []

  for (const row of rows) {
    const product = getProductById(row.product_id)
    if (!product) continue
    if (row.saved_for_later === 1) {
      savedForLater.push(product)
    } else {
      items.push({
        id: row.id,
        productId: row.product_id,
        product,
        quantity: row.quantity,
        addedAt: new Date(row.added_at),
      })
    }
  }

  const meta = db.prepare('SELECT coupon_code FROM owner_meta WHERE owner_id = ?').get(ownerId) as
    | { coupon_code: string | null }
    | undefined
  let couponCode = meta?.coupon_code ?? null

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)
  let discount = 0

  if (couponCode) {
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(couponCode) as
      | {
          type: 'percentage' | 'fixed'
          value: number
          min_order_amount: number
          max_discount: number | null
          valid_until: string
          usage_limit: number
          used_count: number
        }
      | undefined
    if (
      coupon &&
      subtotal >= coupon.min_order_amount &&
      new Date(coupon.valid_until).getTime() >= Date.now() &&
      coupon.used_count < coupon.usage_limit
    ) {
      discount =
        coupon.type === 'percentage'
          ? Math.min(Math.round((subtotal * coupon.value) / 100), coupon.max_discount ?? Infinity)
          : coupon.value
    } else if (subtotal === 0) {
      discount = 0
    } else {
      couponCode = null
      db.prepare('UPDATE owner_meta SET coupon_code = NULL WHERE owner_id = ?').run(ownerId)
    }
  }

  const shipping = subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : 99
  const tax = Math.round(Math.max(0, subtotal - discount) * 0.18)
  const total = Math.max(0, subtotal - discount + shipping + tax)

  return {
    items,
    savedForLater,
    couponCode,
    freeShippingThreshold: settings.freeShippingThreshold,
    totals: { subtotal, discount, shipping, tax, total, itemCount },
  }
}

export async function GET() {
  const ownerId = getReadOwnerId()
  return NextResponse.json(loadCartPayload(ownerId))
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const action = String(body.action || 'add')
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()

    if (action === 'add') {
      const productId = String(body.productId || '')
      const quantity = Math.max(1, Number(body.quantity || 1))
      const product = getProductById(productId)
      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 })
      }
      if (product.stock <= 0) {
        return NextResponse.json({ error: 'Product is out of stock' }, { status: 400 })
      }
      const existing = db
        .prepare('SELECT id, quantity FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0')
        .get(ownerId, productId) as { id: string; quantity: number } | undefined

      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, Math.max(1, product.stock))
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(nextQty, existing.id)
      } else {
        db.prepare(
          'INSERT INTO cart_items (id, owner_id, product_id, quantity, saved_for_later, added_at) VALUES (?, ?, ?, ?, 0, ?)'
        ).run(`ci-${crypto.randomUUID()}`, ownerId, productId, Math.min(quantity, product.stock), new Date().toISOString())
      }
      const res = NextResponse.json(loadCartPayload(ownerId))
      attachGuestCookie(res, newGuestId)
      return res
    }

    if (action === 'saveForLater') {
      const productId = String(body.productId || '')
      db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0').run(
        ownerId,
        productId
      )
      db.prepare(
        'INSERT OR IGNORE INTO cart_items (id, owner_id, product_id, quantity, saved_for_later, added_at) VALUES (?, ?, ?, 1, 1, ?)'
      ).run(`ci-${crypto.randomUUID()}`, ownerId, productId, new Date().toISOString())
      const res = NextResponse.json(loadCartPayload(ownerId))
      attachGuestCookie(res, newGuestId)
      return res
    }

    if (action === 'moveToCart') {
      const productId = String(body.productId || '')
      const product = getProductById(productId)
      if (!product || product.stock <= 0) {
        return NextResponse.json({ error: 'Item is currently out of stock' }, { status: 400 })
      }
      db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 1').run(
        ownerId,
        productId
      )
      const existing = db
        .prepare('SELECT id, quantity FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0')
        .get(ownerId, productId) as { id: string; quantity: number } | undefined
      if (existing) {
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
          Math.min(existing.quantity + 1, product.stock),
          existing.id
        )
      } else {
        db.prepare(
          'INSERT INTO cart_items (id, owner_id, product_id, quantity, saved_for_later, added_at) VALUES (?, ?, ?, 1, 0, ?)'
        ).run(`ci-${crypto.randomUUID()}`, ownerId, productId, new Date().toISOString())
      }
      const res = NextResponse.json(loadCartPayload(ownerId))
      attachGuestCookie(res, newGuestId)
      return res
    }

    if (action === 'applyCoupon') {
      const code = String(body.code || '').trim().toUpperCase()
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code) as
        | {
            code: string
            min_order_amount: number
            valid_until: string
            usage_limit: number
            used_count: number
          }
        | undefined
      if (!coupon || new Date(coupon.valid_until).getTime() < Date.now() || coupon.used_count >= coupon.usage_limit) {
        return NextResponse.json({ ok: false, error: 'Invalid or expired coupon code' }, { status: 400 })
      }
      const current = loadCartPayload(ownerId)
      if (current.totals.subtotal < coupon.min_order_amount) {
        return NextResponse.json(
          { ok: false, error: `Minimum order ₹${coupon.min_order_amount} required` },
          { status: 400 }
        )
      }
      db.prepare(
        'INSERT INTO owner_meta (owner_id, coupon_code) VALUES (?, ?) ON CONFLICT(owner_id) DO UPDATE SET coupon_code = excluded.coupon_code'
      ).run(ownerId, coupon.code)
      const res = NextResponse.json({ ok: true, message: `Coupon ${coupon.code} applied!`, ...loadCartPayload(ownerId) })
      attachGuestCookie(res, newGuestId)
      return res
    }

    if (action === 'removeCoupon') {
      db.prepare('UPDATE owner_meta SET coupon_code = NULL WHERE owner_id = ?').run(ownerId)
      const res = NextResponse.json(loadCartPayload(ownerId))
      attachGuestCookie(res, newGuestId)
      return res
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const productId = String(body.productId || '')
    const quantity = Number(body.quantity || 0)
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()

    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0').run(
        ownerId,
        productId
      )
    } else {
      const product = getProductById(productId)
      const clamped = product ? Math.min(quantity, Math.max(1, product.stock)) : quantity
      db.prepare(
        'UPDATE cart_items SET quantity = ? WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0'
      ).run(clamped, ownerId, productId)
    }

    const res = NextResponse.json(loadCartPayload(ownerId))
    attachGuestCookie(res, newGuestId)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to update quantity' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const productId = searchParams.get('productId')
  const { ownerId, newGuestId } = getOrCreateOwnerId()
  const db = getDb()

  if (productId) {
    db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = 0').run(
      ownerId,
      productId
    )
  } else {
    db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND saved_for_later = 0').run(ownerId)
    db.prepare('UPDATE owner_meta SET coupon_code = NULL WHERE owner_id = ?').run(ownerId)
  }

  const res = NextResponse.json(loadCartPayload(ownerId))
  attachGuestCookie(res, newGuestId)
  return res
}
