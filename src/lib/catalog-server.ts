import { BikeBrand, Brand, Category, Coupon, Order, Product, ProductReview, StoreSettings } from '@/types'
import { getDb } from './db'
import { matchesCategory } from './catalog'

interface ProductRow {
  id: string
  sku: string
  name: string
  description: string
  short_description: string
  brand_id: string
  brand_name: string
  category_id: string
  category_name: string
  images_json: string
  price: number
  original_price: number
  discount: number
  stock: number
  is_oem: number
  oem_part_number: string | null
  specifications_json: string
  compatible_bikes_json: string
  tags_json: string
  rating: number
  review_count: number
  is_new: number
  is_featured: number
  is_best_seller: number
  warranty_months: number
  created_at: string
  updated_at: string
}

export function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    description: row.description,
    shortDescription: row.short_description,
    brandId: row.brand_id,
    brandName: row.brand_name,
    categoryId: row.category_id,
    categoryName: row.category_name,
    images: JSON.parse(row.images_json),
    price: row.price,
    originalPrice: row.original_price,
    discount: row.discount,
    stock: row.stock,
    isOEM: Boolean(row.is_oem),
    oemPartNumber: row.oem_part_number ?? undefined,
    specifications: JSON.parse(row.specifications_json),
    compatibleBikes: JSON.parse(row.compatible_bikes_json),
    tags: JSON.parse(row.tags_json),
    rating: row.rating,
    reviewCount: row.review_count,
    isNew: Boolean(row.is_new),
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_best_seller),
    warrantyMonths: row.warranty_months,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

export function getAllProducts(): Product[] {
  const db = getDb()
  const rows = db.prepare('SELECT * FROM products ORDER BY rowid ASC').all() as unknown as ProductRow[]
  return rows.map(mapProductRow)
}

export function getProductById(id: string): Product | null {
  const db = getDb()
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined
  return row ? mapProductRow(row) : null
}

export function getAllCategories(): Category[] {
  const db = getDb()
  const cats = db.prepare('SELECT * FROM categories ORDER BY rowid ASC').all() as Array<{
    id: string
    name: string
    slug: string
    description: string
    image: string
    icon: string
    product_count: number
  }>
  const products = getAllProducts()
  return cats.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image: c.image,
    icon: c.icon,
    productCount: products.filter((p) => matchesCategory(p, c.id)).length,
  }))
}

export function getAllPartBrands(): Brand[] {
  const db = getDb()
  const rows = db.prepare('SELECT * FROM part_brands ORDER BY rowid ASC').all() as Array<{
    id: string
    name: string
    logo: string
    description: string
    is_oem: number
    product_count: number
  }>
  const counts = db
    .prepare('SELECT brand_id, COUNT(*) AS cnt FROM products GROUP BY brand_id')
    .all() as Array<{ brand_id: string; cnt: number }>
  const countMap = new Map(counts.map((c) => [c.brand_id, c.cnt]))
  return rows.map((b) => ({
    id: b.id,
    name: b.name,
    logo: b.logo,
    description: b.description,
    isOEM: Boolean(b.is_oem),
    productCount: countMap.get(b.id) ?? 0,
  }))
}

export function getAllBikeBrands(): BikeBrand[] {
  const db = getDb()
  const rows = db.prepare('SELECT * FROM bike_brands ORDER BY rowid ASC').all() as Array<{
    id: string
    name: string
    logo: string
    models_json: string
  }>
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    logo: r.logo,
    models: JSON.parse(r.models_json),
  }))
}

export function getActiveCoupons(): Coupon[] {
  const db = getDb()
  const rows = db.prepare('SELECT * FROM coupons WHERE is_active = 1 ORDER BY rowid ASC').all() as Array<{
    id: string
    code: string
    description: string
    type: 'percentage' | 'fixed'
    value: number
    min_order_amount: number
    max_discount: number | null
    valid_from: string
    valid_until: string
    usage_limit: number
    used_count: number
    is_active: number
  }>
  return rows.map((c) => ({
    id: c.id,
    code: c.code,
    description: c.description,
    type: c.type,
    value: c.value,
    minOrderAmount: c.min_order_amount,
    maxDiscount: c.max_discount ?? undefined,
    validFrom: new Date(c.valid_from),
    validUntil: new Date(c.valid_until),
    usageLimit: c.usage_limit,
    usedCount: c.used_count,
    isActive: Boolean(c.is_active),
  }))
}

export function getProductReviews(productId?: string): ProductReview[] {
  const db = getDb()
  const rows = (
    productId
      ? db.prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC').all(productId)
      : db.prepare('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 20').all()
  ) as Array<{
    id: string
    product_id: string
    user_id: string
    user_name: string
    rating: number
    title: string
    comment: string
    verified: number
    helpful: number
    created_at: string
  }>
  return rows.map((r) => ({
    id: r.id,
    productId: r.product_id,
    userId: r.user_id,
    userName: r.user_name,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    verified: Boolean(r.verified),
    helpful: r.helpful,
    createdAt: new Date(r.created_at),
  }))
}

export function getStoreSettings(): StoreSettings {
  const db = getDb()
  const rows = db.prepare('SELECT key, value FROM store_settings').all() as Array<{ key: string; value: string }>
  const map = new Map(rows.map((r) => [r.key, r.value]))
  return {
    storeName: map.get('storeName') || 'MOTOPARTS India',
    currency: map.get('currency') || 'INR',
    freeShippingThreshold: Number(map.get('freeShippingThreshold') || 1999),
    supportEmail: map.get('supportEmail') || 'support@motoparts.in',
    supportPhone: map.get('supportPhone') || '1800-102-6686',
    officeAddress: map.get('officeAddress') || '42, 100 Feet Road, Indiranagar, Bengaluru 560038, Karnataka, India',
  }
}

export function mapOrderRow(row: {
  id: string
  user_id: string
  items_json: string
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  status: string
  payment_method: string
  payment_status: string
  shipping_address_json: string
  billing_address_json: string
  tracking_number: string
  estimated_delivery: string
  timeline_json: string
  created_at: string
  updated_at: string
}): Order {
  return {
    id: row.id,
    userId: row.user_id,
    items: JSON.parse(row.items_json),
    subtotal: row.subtotal,
    discount: row.discount,
    shipping: row.shipping,
    tax: row.tax,
    total: row.total,
    status: row.status as Order['status'],
    paymentMethod: row.payment_method as Order['paymentMethod'],
    paymentStatus: row.payment_status as Order['paymentStatus'],
    shippingAddress: JSON.parse(row.shipping_address_json),
    billingAddress: JSON.parse(row.billing_address_json),
    trackingNumber: row.tracking_number,
    estimatedDelivery: new Date(row.estimated_delivery),
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
    timeline: JSON.parse(row.timeline_json),
  }
}
