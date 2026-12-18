import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { attachGuestCookie, getOrCreateOwnerId, getReadOwnerId } from '@/lib/auth-server'
import { getProductById, getStoreSettings, mapOrderRow } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'
import { Address, OrderItem, PaymentMethod } from '@/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ownerId = getReadOwnerId()
  if (!ownerId) return NextResponse.json({ orders: [] })
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(ownerId) as unknown as Parameters<typeof mapOrderRow>[0][]
  return NextResponse.json({ orders: rows.map(mapOrderRow) })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { ownerId, newGuestId } = getOrCreateOwnerId()
    const db = getDb()
    const settings = getStoreSettings()

    const cartRows = db
      .prepare('SELECT id, product_id, quantity FROM cart_items WHERE owner_id = ? AND saved_for_later = 0')
      .all(ownerId) as Array<{ id: string; product_id: string; quantity: number }>

    if (cartRows.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty' }, { status: 400 })
    }

    const deliveryMethod = body.deliveryMethod === 'standard' ? 'standard' : 'express'
    const paymentMethod = (['upi', 'card', 'netbanking', 'cod'].includes(body.paymentMethod)
      ? body.paymentMethod
      : 'upi') as PaymentMethod

    const shippingAddress = body.shippingAddress as Address | undefined
    if (
      !shippingAddress ||
      !shippingAddress.name?.trim() ||
      !shippingAddress.phone?.trim() ||
      !shippingAddress.addressLine1?.trim() ||
      !shippingAddress.city?.trim() ||
      !shippingAddress.state?.trim() ||
      !/^\d{6}$/.test((shippingAddress.pincode || '').trim())
    ) {
      return NextResponse.json({ error: 'Valid delivery address and 6-digit PIN code are required' }, { status: 400 })
    }

    const orderItems: OrderItem[] = []
    let subtotal = 0

    for (const row of cartRows) {
      const prod = getProductById(row.product_id)
      if (!prod) {
        return NextResponse.json({ error: `Product ${row.product_id} no longer exists` }, { status: 400 })
      }
      if (prod.stock < row.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${prod.name} (${prod.stock} available)` },
          { status: 400 }
        )
      }
      const lineTotal = prod.price * row.quantity
      subtotal += lineTotal
      orderItems.push({
        id: `oi-${crypto.randomUUID().slice(0, 8)}`,
        productId: prod.id,
        productName: prod.name,
        productImage: prod.images[0],
        brandName: prod.brandName,
        quantity: row.quantity,
        price: prod.price,
        total: lineTotal,
      })
    }

    const meta = db.prepare('SELECT coupon_code FROM owner_meta WHERE owner_id = ?').get(ownerId) as
      | { coupon_code: string | null }
      | undefined
    const couponCode = meta?.coupon_code ?? null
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
      }
    }

    const freeThreshold = settings.freeShippingThreshold
    const shipping = subtotal >= freeThreshold ? 0 : deliveryMethod === 'express' ? 149 : 99
    const tax = Math.round(Math.max(0, subtotal - discount) * 0.18)
    const total = Math.max(0, subtotal - discount + shipping + tax)

    const now = new Date()
    const estimatedDelivery = new Date(now.getTime() + (deliveryMethod === 'express' ? 2 : 4) * 86400000)
    const orderId = `ORD-${now.getFullYear()}-${String(crypto.randomInt(100000, 999999))}`
    const trackingNumber = `MP${crypto.randomInt(10000000, 99999999)}IN`
    const timeline = [
      {
        id: 't1',
        status: 'pending',
        title: 'Order Placed',
        description: 'Order received and verified by MOTOPARTS',
        timestamp: now.toISOString(),
        completed: true,
      },
      {
        id: 't2',
        status: 'confirmed',
        title: 'Order Confirmed',
        description: `Queued for ${deliveryMethod === 'express' ? 'Express Air' : 'Surface'} dispatch`,
        timestamp: now.toISOString(),
        completed: true,
      },
      {
        id: 't3',
        status: 'shipped',
        title: 'Dispatched',
        description: `Tracking AWB ${trackingNumber}`,
        timestamp: now.toISOString(),
        completed: false,
      },
      {
        id: 't4',
        status: 'delivered',
        title: 'Delivered',
        description: 'Handed over to recipient',
        timestamp: estimatedDelivery.toISOString(),
        completed: false,
      },
    ]

    db.exec('BEGIN')
    try {
      for (const item of orderItems) {
        db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?').run(
          item.quantity,
          item.productId,
          item.quantity
        )
      }
      if (couponCode && discount > 0) {
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(couponCode)
      }
      db.prepare(
        `INSERT INTO orders (
          id, user_id, items_json, subtotal, discount, shipping, tax, total, coupon_code,
          status, payment_method, payment_status, shipping_address_json, billing_address_json,
          tracking_number, estimated_delivery, timeline_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        orderId,
        ownerId,
        JSON.stringify(orderItems),
        subtotal,
        discount,
        shipping,
        tax,
        total,
        couponCode,
        'confirmed',
        paymentMethod,
        paymentMethod === 'cod' ? 'pending' : 'paid',
        JSON.stringify(shippingAddress),
        JSON.stringify(shippingAddress),
        trackingNumber,
        estimatedDelivery.toISOString(),
        JSON.stringify(timeline),
        now.toISOString(),
        now.toISOString()
      )
      db.prepare('DELETE FROM cart_items WHERE owner_id = ? AND saved_for_later = 0').run(ownerId)
      db.prepare('UPDATE owner_meta SET coupon_code = NULL WHERE owner_id = ?').run(ownerId)
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }

    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Parameters<typeof mapOrderRow>[0]
    const res = NextResponse.json({ order: mapOrderRow(row) })
    attachGuestCookie(res, newGuestId)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 })
  }
}
