import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import {
  SEED_BANNERS,
  SEED_BIKE_BRANDS,
  SEED_CATEGORIES,
  SEED_CMS_PAGES,
  SEED_COUPONS,
  SEED_PART_BRANDS,
  SEED_PRODUCTS,
  SEED_ROLES,
  SEED_SETTINGS,
  SEED_SUPPLIERS,
  SEED_WAREHOUSES,
} from './seed-data'

declare global {
  // eslint-disable-next-line no-var
  var __motopartsDb: DatabaseSync | undefined
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      code TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'home',
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '/images/engine.svg',
      icon TEXT NOT NULL DEFAULT 'Cog',
      product_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS part_brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      logo TEXT NOT NULL DEFAULT '/images/engine.svg',
      description TEXT NOT NULL DEFAULT '',
      is_oem INTEGER NOT NULL DEFAULT 0,
      product_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS bike_brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      logo TEXT NOT NULL DEFAULT '/images/engine.svg',
      models_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      short_description TEXT NOT NULL DEFAULT '',
      brand_id TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      images_json TEXT NOT NULL DEFAULT '[]',
      price REAL NOT NULL,
      original_price REAL NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      is_oem INTEGER NOT NULL DEFAULT 0,
      oem_part_number TEXT,
      specifications_json TEXT NOT NULL DEFAULT '{}',
      compatible_bikes_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      rating REAL NOT NULL DEFAULT 0,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      warranty_months INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS garage_bikes (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      brand_id TEXT NOT NULL,
      brand_name TEXT NOT NULL,
      model_id TEXT NOT NULL,
      model_name TEXT NOT NULL,
      year_id TEXT NOT NULL,
      year INTEGER NOT NULL,
      variant_id TEXT NOT NULL,
      variant_name TEXT NOT NULL,
      is_primary INTEGER NOT NULL DEFAULT 0,
      added_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      owner_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (owner_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      saved_for_later INTEGER NOT NULL DEFAULT 0,
      added_at TEXT NOT NULL,
      UNIQUE (owner_id, product_id, saved_for_later)
    );

    CREATE TABLE IF NOT EXISTS owner_meta (
      owner_id TEXT PRIMARY KEY,
      coupon_code TEXT,
      delivery_location TEXT DEFAULT '',
      delivery_pincode TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      min_order_amount REAL NOT NULL DEFAULT 0,
      max_discount REAL,
      valid_from TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      usage_limit INTEGER NOT NULL DEFAULT 1000,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount REAL NOT NULL DEFAULT 0,
      shipping REAL NOT NULL DEFAULT 0,
      tax REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      coupon_code TEXT,
      status TEXT NOT NULL DEFAULT 'confirmed',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'paid',
      shipping_address_json TEXT NOT NULL,
      billing_address_json TEXT NOT NULL,
      tracking_number TEXT NOT NULL,
      estimated_delivery TEXT NOT NULL,
      timeline_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS returns (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested',
      amount REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      helpful INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      categories_json TEXT NOT NULL DEFAULT '[]',
      lead_time_days INTEGER NOT NULL DEFAULT 3,
      rating REAL NOT NULL DEFAULT 4.8,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS warehouses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      capacity_percent INTEGER NOT NULL DEFAULT 50,
      total_skus INTEGER NOT NULL DEFAULT 0,
      manager TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      placement TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active'
    );

    CREATE TABLE IF NOT EXISTS cms_pages (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      updated TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      users INTEGER NOT NULL DEFAULT 0,
      permissions TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `)
}

function seedCatalogIfEmpty(db: DatabaseSync) {
  const row = db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number }
  if (row.count > 0) return

  db.exec('BEGIN')
  try {
    const insertCat = db.prepare(
      'INSERT INTO categories (id, name, slug, description, image, icon, product_count) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    for (const c of SEED_CATEGORIES) {
      insertCat.run(c.id, c.name, c.slug, c.description, c.image, c.icon, c.productCount)
    }

    const insertBrand = db.prepare(
      'INSERT INTO part_brands (id, name, logo, description, is_oem, product_count) VALUES (?, ?, ?, ?, ?, ?)'
    )
    for (const b of SEED_PART_BRANDS) {
      insertBrand.run(b.id, b.name, b.logo, b.description, b.isOEM ? 1 : 0, b.productCount)
    }

    const insertBikeBrand = db.prepare(
      'INSERT INTO bike_brands (id, name, logo, models_json) VALUES (?, ?, ?, ?)'
    )
    for (const bb of SEED_BIKE_BRANDS) {
      insertBikeBrand.run(bb.id, bb.name, bb.logo, JSON.stringify(bb.models))
    }

    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, sku, name, description, short_description, brand_id, brand_name,
        category_id, category_name, images_json, price, original_price, discount, stock,
        is_oem, oem_part_number, specifications_json, compatible_bikes_json, tags_json,
        rating, review_count, is_new, is_featured, is_best_seller, warranty_months,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const p of SEED_PRODUCTS) {
      insertProduct.run(
        p.id,
        p.sku,
        p.name,
        p.description,
        p.shortDescription,
        p.brandId,
        p.brandName,
        p.categoryId,
        p.categoryName,
        JSON.stringify(p.images),
        p.price,
        p.originalPrice,
        p.discount,
        p.stock,
        p.isOEM ? 1 : 0,
        p.oemPartNumber ?? null,
        JSON.stringify(p.specifications),
        JSON.stringify(p.compatibleBikes),
        JSON.stringify(p.tags),
        p.rating,
        p.reviewCount,
        p.isNew ? 1 : 0,
        p.isFeatured ? 1 : 0,
        p.isBestSeller ? 1 : 0,
        p.warrantyMonths,
        new Date(p.createdAt).toISOString(),
        new Date(p.updatedAt).toISOString()
      )
    }

    const insertCoupon = db.prepare(`
      INSERT INTO coupons (
        id, code, description, type, value, min_order_amount, max_discount,
        valid_from, valid_until, usage_limit, used_count, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const cp of SEED_COUPONS) {
      insertCoupon.run(
        cp.id,
        cp.code,
        cp.description,
        cp.type,
        cp.value,
        cp.minOrderAmount,
        cp.maxDiscount ?? null,
        cp.validFrom ? new Date(cp.validFrom).toISOString() : new Date().toISOString(),
        new Date(cp.validUntil).toISOString(),
        cp.usageLimit ?? null,
        cp.usedCount ?? 0,
        cp.isActive !== false ? 1 : 0
      )
    }

    const insertWarehouse = db.prepare(
      'INSERT INTO warehouses (id, name, code, city, state, capacity_percent, total_skus, manager) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    for (const w of SEED_WAREHOUSES) {
      insertWarehouse.run(w.id, w.name, w.code, w.city, w.state, w.capacityPercent, w.totalSkus, w.manager)
    }

    const insertSupplier = db.prepare(
      'INSERT INTO suppliers (id, name, contact_person, email, phone, city, categories_json, lead_time_days, rating, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    for (const s of SEED_SUPPLIERS) {
      insertSupplier.run(
        s.id,
        s.name,
        s.contactPerson,
        s.email,
        s.phone,
        s.city,
        JSON.stringify(s.categories),
        s.leadTimeDays,
        s.rating,
        s.status
      )
    }

    const insertBanner = db.prepare('INSERT INTO banners (id, title, placement, status) VALUES (?, ?, ?, ?)')
    for (const b of SEED_BANNERS) insertBanner.run(b.id, b.title, b.placement, b.status)

    const insertCms = db.prepare('INSERT INTO cms_pages (id, title, slug, updated) VALUES (?, ?, ?, ?)')
    for (const p of SEED_CMS_PAGES) insertCms.run(p.id, p.title, p.slug, p.updated)

    const insertRole = db.prepare('INSERT INTO roles (id, name, users, permissions) VALUES (?, ?, ?, ?)')
    for (const r of SEED_ROLES) insertRole.run(r.id, r.name, r.users, r.permissions)

    const insertSetting = db.prepare('INSERT INTO store_settings (key, value) VALUES (?, ?)')
    insertSetting.run('storeName', SEED_SETTINGS.storeName)
    insertSetting.run('currency', SEED_SETTINGS.currency)
    insertSetting.run('freeShippingThreshold', String(SEED_SETTINGS.freeShippingThreshold))
    insertSetting.run('supportEmail', SEED_SETTINGS.supportEmail)
    insertSetting.run('supportPhone', SEED_SETTINGS.supportPhone)
    insertSetting.run('officeAddress', SEED_SETTINGS.officeAddress)

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__motopartsDb) {
    const dataDir = path.join(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    const dbPath = path.join(dataDir, 'motoparts.db')
    const db = new DatabaseSync(dbPath)
    initSchema(db)
    seedCatalogIfEmpty(db)
    globalThis.__motopartsDb = db
  }
  return globalThis.__motopartsDb
}
