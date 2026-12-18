import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'
import {
  getAllBikeBrands,
  getAllCategories,
  getAllPartBrands,
  getAllProducts,
  getProductReviews,
  mapOrderRow,
} from '@/lib/catalog-server'
import { getDb } from '@/lib/db'
import { slugify } from '@/lib/utils'

export const dynamic = 'force-dynamic'

function ensureAdmin() {
  const user = getSessionUser()
  if (!user || user.role !== 'admin') {
    return null
  }
  return user
}

function listResource(resource: string) {
  const db = getDb()
  switch (resource) {
    case 'products':
      return getAllProducts()
    case 'categories':
      return getAllCategories()
    case 'brands':
      return getAllPartBrands()
    case 'motorcycles':
      return getAllBikeBrands().flatMap((b) =>
        b.models.map((m) => ({
          id: m.id,
          brandId: b.id,
          brand: b.name,
          model: m.name,
          years: m.years.map((y) => y.year).join(', '),
        }))
      )
    case 'compatibility':
      return getAllProducts().map((p) => ({
        id: p.id,
        sku: p.sku,
        part: p.name,
        bike: p.compatibleBikes[0] ? `${p.compatibleBikes[0].brandName} ${p.compatibleBikes[0].modelName}` : 'Universal',
        status: p.compatibleBikes[0]?.compatibility || 'confirmed',
      }))
    case 'inventory':
      return getAllProducts().map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        stock: p.stock,
        status: p.stock === 0 ? 'Out of Stock' : p.stock < 10 ? 'Low Stock' : 'Healthy',
      }))
    case 'warehouses':
      return (
        db.prepare('SELECT * FROM warehouses ORDER BY rowid ASC').all() as Array<{
          id: string
          name: string
          code: string
          city: string
          state: string
          capacity_percent: number
          total_skus: number
          manager: string
        }>
      ).map((w) => ({
        id: w.id,
        code: w.code,
        name: w.name,
        city: w.city,
        state: w.state,
        totalSkus: w.total_skus,
        capacityPercent: w.capacity_percent,
        manager: w.manager,
      }))
    case 'suppliers':
      return (
        db.prepare('SELECT * FROM suppliers ORDER BY rowid ASC').all() as Array<{
          id: string
          name: string
          contact_person: string
          email: string
          phone: string
          city: string
          lead_time_days: number
          status: string
        }>
      ).map((s) => ({
        id: s.id,
        name: s.name,
        contactPerson: s.contact_person,
        email: s.email,
        phone: s.phone,
        city: s.city,
        leadTimeDays: s.lead_time_days,
        status: s.status,
      }))
    case 'orders':
      return (
        db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as unknown as Parameters<typeof mapOrderRow>[0][]
      ).map(mapOrderRow)
    case 'customers': {
      const users = db
        .prepare("SELECT id, name, email, phone, status, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC")
        .all() as Array<{ id: string; name: string; email: string; phone: string; status: string; created_at: string }>
      const orders = db.prepare('SELECT user_id, total FROM orders').all() as Array<{ user_id: string; total: number }>
      return users.map((u) => {
        const userOrders = orders.filter((o) => o.user_id === u.id)
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          ordersCount: userOrders.length,
          totalSpent: userOrders.reduce((s, o) => s + o.total, 0),
          status: u.status,
        }
      })
    }
    case 'shipping':
      return (
        db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as unknown as Parameters<typeof mapOrderRow>[0][]
      ).map((r) => {
        const o = mapOrderRow(r)
        return {
          id: o.id,
          awb: o.trackingNumber || 'PENDING',
          city: o.shippingAddress.city,
          courier: 'BlueDart Air',
          status: o.status,
        }
      })
    case 'returns':
      return (
        db.prepare('SELECT * FROM returns ORDER BY created_at DESC').all() as Array<{
          id: string
          order_id: string
          customer_name: string
          amount: number
          reason: string
          status: string
        }>
      ).map((r) => ({
        id: r.id,
        orderId: r.order_id,
        customer: r.customer_name,
        amount: r.amount,
        reason: r.reason,
        status: r.status,
      }))
    case 'coupons':
      return (
        db.prepare('SELECT * FROM coupons ORDER BY rowid ASC').all() as Array<{
          id: string
          code: string
          description: string
          type: string
          value: number
          min_order_amount: number
          used_count: number
          usage_limit: number
          is_active: number
        }>
      ).map((c) => ({
        id: c.id,
        code: c.code,
        description: c.description,
        type: c.type,
        value: c.value,
        minOrderAmount: c.min_order_amount,
        usedCount: c.used_count,
        usageLimit: c.usage_limit,
        isActive: Boolean(c.is_active),
      }))
    case 'reviews':
      return getProductReviews()
    case 'banners':
      return db.prepare('SELECT * FROM banners ORDER BY rowid ASC').all()
    case 'content':
      return db.prepare('SELECT * FROM cms_pages ORDER BY rowid ASC').all()
    case 'roles':
      return db.prepare('SELECT * FROM roles ORDER BY rowid ASC').all()
    default:
      return null
  }
}

export async function GET(_req: Request, { params }: { params: { resource: string } }) {
  if (!ensureAdmin()) return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  const rows = listResource(params.resource)
  if (!rows) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 })
  return NextResponse.json({ rows })
}

export async function POST(req: Request, { params }: { params: { resource: string } }) {
  if (!ensureAdmin()) return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  try {
    const body = await req.json()
    const db = getDb()
    const now = new Date().toISOString()

    switch (params.resource) {
      case 'products': {
        const id = `prod-${crypto.randomUUID().slice(0, 8)}`
        const price = Number(body.price || 0)
        const originalPrice = Number(body.originalPrice || price)
        const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0
        db.prepare(
          `INSERT INTO products (
            id, sku, name, description, short_description, brand_id, brand_name,
            category_id, category_name, images_json, price, original_price, discount, stock,
            is_oem, oem_part_number, specifications_json, compatible_bikes_json, tags_json,
            rating, review_count, is_new, is_featured, is_best_seller, warranty_months,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, 0, 0, ?, ?, ?)`
        ).run(
          id,
          String(body.sku || `MP-${Date.now()}`).trim(),
          String(body.name || 'New Spare Part').trim(),
          String(body.description || body.name || 'Genuine spare part').trim(),
          String(body.shortDescription || body.name || 'Spare part').trim(),
          String(body.brandId || 'brembo'),
          String(body.brandName || 'Brembo'),
          String(body.categoryId || 'engine-parts'),
          String(body.categoryName || 'Engine Parts'),
          JSON.stringify(['/images/engine.svg']),
          price,
          originalPrice,
          discount,
          Number(body.stock ?? 10),
          body.isOEM ? 1 : 0,
          body.oemPartNumber ? String(body.oemPartNumber) : null,
          JSON.stringify({}),
          JSON.stringify([]),
          JSON.stringify([String(body.categoryName || 'Spare Part')]),
          Number(body.warrantyMonths ?? 6),
          now,
          now
        )
        break
      }
      case 'categories': {
        const name = String(body.name || '').trim()
        const slug = String(body.slug || slugify(name))
        db.prepare(
          'INSERT INTO categories (id, name, slug, description, image, icon, product_count) VALUES (?, ?, ?, ?, ?, ?, 0)'
        ).run(slug, name, slug, String(body.description || ''), '/images/engine.svg', 'Cog')
        break
      }
      case 'brands': {
        const name = String(body.name || '').trim()
        const id = slugify(name)
        db.prepare(
          'INSERT INTO part_brands (id, name, logo, description, is_oem, product_count) VALUES (?, ?, ?, ?, ?, 0)'
        ).run(id, name, '/images/engine.svg', String(body.description || ''), body.isOEM ? 1 : 0)
        break
      }
      case 'warehouses': {
        db.prepare(
          'INSERT INTO warehouses (id, name, code, city, state, capacity_percent, total_skus, manager) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          `wh-${crypto.randomUUID().slice(0, 6)}`,
          String(body.name || ''),
          String(body.code || '').toUpperCase(),
          String(body.city || ''),
          String(body.state || ''),
          Number(body.capacityPercent ?? 50),
          Number(body.totalSkus ?? 0),
          String(body.manager || 'Hub Manager')
        )
        break
      }
      case 'suppliers': {
        db.prepare(
          'INSERT INTO suppliers (id, name, contact_person, email, phone, city, categories_json, lead_time_days, rating, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 4.8, ?)'
        ).run(
          `sup-${crypto.randomUUID().slice(0, 6)}`,
          String(body.name || ''),
          String(body.contactPerson || ''),
          String(body.email || ''),
          String(body.phone || ''),
          String(body.city || ''),
          JSON.stringify([]),
          Number(body.leadTimeDays ?? 3),
          String(body.status || 'active')
        )
        break
      }
      case 'coupons': {
        db.prepare(
          'INSERT INTO coupons (id, code, description, type, value, min_order_amount, max_discount, valid_from, valid_until, usage_limit, used_count, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
        ).run(
          `cpn-${crypto.randomUUID().slice(0, 6)}`,
          String(body.code || '').toUpperCase(),
          String(body.description || ''),
          body.type === 'fixed' ? 'fixed' : 'percentage',
          Number(body.value ?? 10),
          Number(body.minOrderAmount ?? 999),
          body.maxDiscount ? Number(body.maxDiscount) : null,
          now,
          new Date(Date.now() + 365 * 86400000).toISOString(),
          Number(body.usageLimit ?? 500),
          body.isActive === false ? 0 : 1
        )
        break
      }
      case 'banners': {
        db.prepare('INSERT INTO banners (id, title, placement, status) VALUES (?, ?, ?, ?)').run(
          `ban-${crypto.randomUUID().slice(0, 6)}`,
          String(body.title || ''),
          String(body.placement || 'Homepage'),
          String(body.status || 'Active')
        )
        break
      }
      case 'content': {
        db.prepare('INSERT INTO cms_pages (id, title, slug, updated) VALUES (?, ?, ?, ?)').run(
          `pg-${crypto.randomUUID().slice(0, 6)}`,
          String(body.title || ''),
          String(body.slug || '/page'),
          now.slice(0, 10)
        )
        break
      }
      case 'roles': {
        db.prepare('INSERT INTO roles (id, name, users, permissions) VALUES (?, ?, ?, ?)').run(
          `role-${crypto.randomUUID().slice(0, 6)}`,
          String(body.name || ''),
          Number(body.users ?? 0),
          String(body.permissions || 'Read Only')
        )
        break
      }
      case 'motorcycles': {
        const brandName = String(body.brand || '').trim()
        const modelName = String(body.model || '').trim()
        const yearVal = Number(body.years || 2025)
        const brandId = slugify(brandName)
        const modelId = slugify(`${brandId}-${modelName}`)
        const existingBrand = db.prepare('SELECT id, models_json FROM bike_brands WHERE id = ?').get(brandId) as
          | { id: string; models_json: string }
          | undefined
        const newModel = {
          id: modelId,
          brandId,
          name: modelName,
          years: [
            {
              id: `${modelId}-${yearVal}`,
              modelId,
              year: yearVal,
              variants: [{ id: `${modelId}-${yearVal}-std`, yearId: `${modelId}-${yearVal}`, name: 'Standard', engine: 'Single Cylinder', cc: 250 }],
            },
          ],
        }
        if (existingBrand) {
          const models = JSON.parse(existingBrand.models_json) as unknown[]
          models.push(newModel)
          db.prepare('UPDATE bike_brands SET models_json = ? WHERE id = ?').run(JSON.stringify(models), brandId)
        } else {
          db.prepare('INSERT INTO bike_brands (id, name, logo, models_json) VALUES (?, ?, ?, ?)').run(
            brandId,
            brandName,
            '/images/engine.svg',
            JSON.stringify([newModel])
          )
        }
        break
      }
      default:
        return NextResponse.json({ error: `Create not supported for ${params.resource}` }, { status: 400 })
    }

    return NextResponse.json({ rows: listResource(params.resource) })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create record' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: Request, { params }: { params: { resource: string } }) {
  if (!ensureAdmin()) return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  try {
    const body = await req.json()
    const id = String(body.id || '')
    const db = getDb()
    const now = new Date().toISOString()

    switch (params.resource) {
      case 'products':
        db.prepare('UPDATE products SET name = ?, price = ?, stock = ?, brand_name = ?, category_name = ?, updated_at = ? WHERE id = ?').run(
          String(body.name || ''),
          Number(body.price || 0),
          Number(body.stock ?? 0),
          String(body.brandName || ''),
          String(body.categoryName || ''),
          now,
          id
        )
        break
      case 'inventory':
        db.prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?').run(Number(body.stock ?? 0), now, id)
        break
      case 'categories':
        db.prepare('UPDATE categories SET name = ?, slug = ? WHERE id = ?').run(
          String(body.name || ''),
          String(body.slug || ''),
          id
        )
        break
      case 'brands':
        db.prepare('UPDATE part_brands SET name = ?, is_oem = ? WHERE id = ?').run(
          String(body.name || ''),
          body.isOEM ? 1 : 0,
          id
        )
        break
      case 'orders':
      case 'shipping':
        db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(String(body.status || 'confirmed'), now, id)
        break
      case 'customers':
        db.prepare('UPDATE users SET status = ? WHERE id = ?').run(String(body.status || 'active'), id)
        break
      case 'returns':
        db.prepare('UPDATE returns SET status = ? WHERE id = ?').run(String(body.status || 'approved'), id)
        break
      case 'coupons':
        db.prepare('UPDATE coupons SET description = ?, is_active = ?, usage_limit = ? WHERE id = ?').run(
          String(body.description || ''),
          body.isActive === false || body.isActive === 'false' ? 0 : 1,
          Number(body.usageLimit ?? 500),
          id
        )
        break
      case 'warehouses':
        db.prepare('UPDATE warehouses SET name = ?, city = ?, capacity_percent = ? WHERE id = ?').run(
          String(body.name || ''),
          String(body.city || ''),
          Number(body.capacityPercent ?? 50),
          id
        )
        break
      case 'suppliers':
        db.prepare('UPDATE suppliers SET name = ?, contact_person = ?, city = ?, lead_time_days = ?, status = ? WHERE id = ?').run(
          String(body.name || ''),
          String(body.contactPerson || ''),
          String(body.city || ''),
          Number(body.leadTimeDays ?? 3),
          String(body.status || 'active'),
          id
        )
        break
      case 'banners':
        db.prepare('UPDATE banners SET title = ?, placement = ?, status = ? WHERE id = ?').run(
          String(body.title || ''),
          String(body.placement || ''),
          String(body.status || 'Active'),
          id
        )
        break
      case 'content':
        db.prepare('UPDATE cms_pages SET title = ?, slug = ?, updated = ? WHERE id = ?').run(
          String(body.title || ''),
          String(body.slug || ''),
          now.slice(0, 10),
          id
        )
        break
      case 'roles':
        db.prepare('UPDATE roles SET name = ?, users = ?, permissions = ? WHERE id = ?').run(
          String(body.name || ''),
          Number(body.users ?? 0),
          String(body.permissions || ''),
          id
        )
        break
      default:
        return NextResponse.json({ error: `Update not supported for ${params.resource}` }, { status: 400 })
    }

    return NextResponse.json({ rows: listResource(params.resource) })
  } catch {
    return NextResponse.json({ error: 'Failed to update record' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: { resource: string } }) {
  if (!ensureAdmin()) return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id') || ''
  const db = getDb()

  const tableMap: Record<string, string> = {
    products: 'products',
    inventory: 'products',
    compatibility: 'products',
    categories: 'categories',
    brands: 'part_brands',
    warehouses: 'warehouses',
    suppliers: 'suppliers',
    orders: 'orders',
    shipping: 'orders',
    returns: 'returns',
    coupons: 'coupons',
    reviews: 'reviews',
    banners: 'banners',
    content: 'cms_pages',
    roles: 'roles',
  }

  if (params.resource === 'customers') {
    db.prepare("DELETE FROM users WHERE id = ? AND role = 'customer'").run(id)
  } else if (params.resource === 'motorcycles') {
    const brands = db.prepare('SELECT id, models_json FROM bike_brands').all() as Array<{ id: string; models_json: string }>
    for (const b of brands) {
      const models = JSON.parse(b.models_json) as Array<{ id: string }>
      const next = models.filter((m) => m.id !== id)
      if (next.length !== models.length) {
        db.prepare('UPDATE bike_brands SET models_json = ? WHERE id = ?').run(JSON.stringify(next), b.id)
      }
    }
  } else if (tableMap[params.resource]) {
    db.prepare(`DELETE FROM ${tableMap[params.resource]} WHERE id = ?`).run(id)
  } else {
    return NextResponse.json({ error: 'Delete not supported' }, { status: 400 })
  }

  return NextResponse.json({ rows: listResource(params.resource) })
}
