import {
  Address,
  BikeBrand,
  Brand,
  CartItem,
  Category,
  Coupon,
  Notification,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductReview,
  ReturnRequest,
  SavedBike,
  StoreSettings,
  UserProfile,
} from '@/types'
import {
  BackendAddress,
  BackendBikeBrand,
  BackendBrand,
  BackendCart,
  BackendCategory,
  BackendNotification,
  BackendOffer,
  BackendOrder,
  BackendProduct,
  BackendReturn,
  BackendReview,
  BackendSavedBike,
  BackendUser,
} from '@/types/api'
import { resolveMediaUrl } from './config'

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'MOTOPARTS India',
  currency: 'INR',
  freeShippingThreshold: 1999,
  standardShippingCost: 99,
  expressShippingCost: 149,
  supportEmail: 'support@motoparts.in',
  supportPhone: '1800-102-6686',
  officeAddress: '42, 100 Feet Road, Indiranagar, Bengaluru 560038, Karnataka, India',
  features: {
    cod: true,
    reviews: true,
    wishlist: true,
    guestCheckout: true,
  },
}

export function mapUser(u: BackendUser): UserProfile {
  return {
    id: u.id,
    name: u.name || u.email.split('@')[0] || 'Rider',
    email: u.email,
    phone: u.phone || '',
    role: u.role,
    status: u.status,
    emailVerified: u.email_verified,
    avatarUrl: u.avatar_url ? resolveMediaUrl(u.avatar_url) : null,
    permissions: u.permissions,
    deliveryProfile: u.delivery_profile
      ? {
          id: u.delivery_profile.id,
          employeeId: u.delivery_profile.employee_id,
          phone: u.delivery_profile.phone,
          vehicleType: u.delivery_profile.vehicle_type,
          vehicleNumber: u.delivery_profile.vehicle_number,
          isAvailable: u.delivery_profile.is_available,
        }
      : null,
    createdAt: u.created_at ?? undefined,
    lastLoginAt: u.last_login_at,
  }
}

export function mapAddress(a: BackendAddress): Address {
  return {
    id: a.id,
    userId: a.user_id,
    type: a.type,
    name: a.name,
    phone: a.phone,
    addressLine1: a.address_line_1,
    addressLine2: a.address_line_2 ?? undefined,
    landmark: a.landmark ?? undefined,
    city: a.city,
    district: a.district ?? undefined,
    state: a.state,
    country: a.country,
    pincode: a.pincode,
    isDefault: Boolean(a.is_default),
    deliveryInstructions: a.delivery_instructions ?? undefined,
    isServiceable: a.is_serviceable,
  }
}

export function mapProduct(p: BackendProduct): Product {
  const images =
    Array.isArray(p.images) && p.images.length > 0
      ? p.images.map((img) => resolveMediaUrl(img))
      : ['/images/engine.svg']

  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: p.name,
    description: p.description || p.short_description || '',
    shortDescription: p.short_description || '',
    brandId: p.brand_id,
    brandName: p.brand_name || '',
    categoryId: p.category_id,
    categoryName: p.category_name || '',
    subcategoryId: p.subcategory_id ?? undefined,
    images,
    price: Number(p.price ?? 0),
    originalPrice: Number(p.original_price ?? p.price ?? 0),
    discount: Number(p.discount ?? p.discount_percentage ?? 0),
    stock: Number(p.stock ?? 0),
    isOEM: Boolean(p.is_oem),
    isUniversalFit: Boolean(p.is_universal_fit),
    oemPartNumber: p.oem_part_number ?? undefined,
    specifications: p.specifications || {},
    compatibleBikes: Array.isArray(p.compatible_bikes)
      ? p.compatible_bikes.map((cb) => ({
          id: cb.id,
          brandId: cb.brand_id,
          brandName: cb.brand_name,
          modelId: cb.model_id,
          modelName: cb.model_name,
          year: Number(cb.year ?? 2024),
          variant: cb.variant || 'Standard',
          compatibility: cb.compatibility || 'confirmed',
        }))
      : [],
    tags: Array.isArray(p.tags) ? p.tags : [],
    rating: Number(p.rating ?? 0),
    reviewCount: Number(p.review_count ?? 0),
    isNew: Boolean(p.is_new),
    isFeatured: Boolean(p.is_featured),
    isBestSeller: Boolean(p.is_best_seller),
    warrantyMonths: Number(p.warranty_months ?? 0),
    createdAt: p.created_at || new Date().toISOString(),
    updatedAt: p.updated_at || new Date().toISOString(),
  }
}

export function mapCategory(c: BackendCategory): Category {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || '',
    image: resolveMediaUrl(c.image_url, '/images/engine.svg'),
    icon: c.icon || 'Cog',
    parentId: c.parent_id ?? undefined,
    subcategories: Array.isArray(c.subcategories) ? c.subcategories.map(mapCategory) : [],
    productCount: Number(c.product_count ?? 0),
  }
}

export function mapBrand(b: BackendBrand): Brand {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    logo: resolveMediaUrl(b.logo_url, '/images/engine.svg'),
    description: b.description || '',
    isOEM: Boolean(b.is_oem),
    productCount: Number(b.product_count ?? 0),
  }
}

export function mapBikeBrand(b: BackendBikeBrand): BikeBrand {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    logo: resolveMediaUrl(b.logo || b.logo_url, '/images/engine.svg'),
    models: Array.isArray(b.models)
      ? b.models.map((m) => ({
          id: m.id,
          slug: m.slug,
          brandId: m.brand_id || b.id,
          name: m.name,
          image: m.image || m.image_url ? resolveMediaUrl(m.image || m.image_url) : undefined,
          years: Array.isArray(m.years)
            ? m.years.map((y) => ({
                id: y.id,
                modelId: y.model_id || m.id,
                year: y.year,
                variants: Array.isArray(y.variants)
                  ? y.variants.map((v) => ({
                      id: v.id,
                      slug: v.slug,
                      yearId: v.year_id || y.id,
                      name: v.name,
                      engine: v.engine || '',
                      cc: Number(v.cc ?? 0),
                    }))
                  : [],
              }))
            : [],
        }))
      : [],
  }
}

export function mapSavedBike(b: BackendSavedBike): SavedBike {
  return {
    id: b.id,
    brandId: b.brand_id,
    brandName: b.brand_name,
    modelId: b.model_id,
    modelName: b.model_name,
    yearId: b.year_id,
    year: b.year,
    variantId: b.variant_id,
    variantName: b.variant_name,
    engine: b.engine,
    cc: b.cc,
    isPrimary: Boolean(b.is_primary),
    nickname: b.nickname,
    registrationNumber: b.registration_number,
    addedAt: b.added_at,
  }
}

export function mapCart(cart: BackendCart): {
  items: CartItem[]
  savedForLater: Product[]
  couponCode: string | null
  totals: {
    subtotal: number
    discount: number
    shipping: number
    tax: number
    total: number
    itemCount: number
  }
} {
  return {
    items: Array.isArray(cart.items)
      ? cart.items.map((item) => ({
          id: item.id,
          productId: item.product_id,
          product: mapProduct(item.product),
          quantity: item.quantity,
          selectedVariant: item.selected_variant,
          addedAt: item.added_at,
        }))
      : [],
    savedForLater: Array.isArray(cart.saved_for_later) ? cart.saved_for_later.map(mapProduct) : [],
    couponCode: cart.coupon_code ?? null,
    totals: {
      subtotal: Number(cart.subtotal ?? 0),
      discount: Number(cart.discount ?? 0),
      shipping: Number(cart.shipping ?? 0),
      tax: Number(cart.tax ?? 0),
      total: Number(cart.total ?? 0),
      itemCount: Number(cart.item_count ?? 0),
    },
  }
}

export function mapOrder(o: BackendOrder): Order {
  const emptyAddress: Address = {
    id: '',
    userId: '',
    type: 'home',
    name: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  }
  const ship = o.shipping_address
    ? {
        ...emptyAddress,
        id: o.shipping_address.id || '',
        name: o.shipping_address.name || '',
        phone: o.shipping_address.phone || '',
        addressLine1: o.shipping_address.address_line_1 || '',
        addressLine2: o.shipping_address.address_line_2 ?? undefined,
        city: o.shipping_address.city || '',
        state: o.shipping_address.state || '',
        pincode: o.shipping_address.pincode || '',
      }
    : emptyAddress

  const bill = o.billing_address
    ? {
        ...emptyAddress,
        id: o.billing_address.id || '',
        name: o.billing_address.name || '',
        phone: o.billing_address.phone || '',
        addressLine1: o.billing_address.address_line_1 || '',
        addressLine2: o.billing_address.address_line_2 ?? undefined,
        city: o.billing_address.city || '',
        state: o.billing_address.state || '',
        pincode: o.billing_address.pincode || '',
      }
    : ship

  return {
    id: o.id,
    orderNumber: o.order_number,
    userId: '',
    itemsCount: Number(o.items_count ?? (Array.isArray(o.items) ? o.items.length : 0)),
    items: Array.isArray(o.items)
      ? o.items.map((it) => ({
          id: it.id,
          productId: it.product_id,
          productName: it.product_name,
          productSku: it.product_sku,
          productImage: resolveMediaUrl(it.product_image, '/images/engine.svg'),
          brandName: it.brand_name || '',
          quantity: it.quantity,
          price: Number(it.price ?? 0),
          total: Number(it.total ?? 0),
          isReturned: it.is_returned,
          returnedQuantity: it.returned_quantity,
        }))
      : [],
    subtotal: Number(o.subtotal ?? 0),
    discount: Number(o.discount ?? 0),
    shipping: Number(o.shipping ?? 0),
    tax: Number(o.tax ?? 0),
    total: Number(o.total ?? 0),
    couponCode: o.coupon_code,
    couponDiscount: o.coupon_discount,
    deliveryMethod: o.delivery_method,
    status: (o.status || 'pending') as OrderStatus,
    paymentMethod: (o.payment_method || 'cod') as PaymentMethod,
    paymentStatus: (o.payment_status || 'pending') as PaymentStatus,
    shippingAddress: ship,
    billingAddress: bill,
    trackingNumber: o.tracking_number ?? undefined,
    courierName: o.courier_name ?? undefined,
    estimatedDelivery: o.estimated_delivery_date ?? undefined,
    createdAt: o.created_at,
    updatedAt: o.updated_at || o.created_at,
    timeline: Array.isArray(o.timeline)
      ? o.timeline.map((t) => ({
          id: t.id,
          status: t.status as OrderStatus,
          title: t.title,
          description: t.description,
          timestamp: t.timestamp,
          completed: t.completed,
        }))
      : [],
  }
}

export function mapReview(r: BackendReview): ProductReview {
  return {
    id: r.id,
    productId: r.product_id,
    userId: r.user_id || '',
    userName: r.user_name || 'Rider',
    userAvatar: r.user_avatar ? resolveMediaUrl(r.user_avatar) : undefined,
    rating: Number(r.rating ?? 5),
    title: r.title || '',
    comment: r.comment || '',
    verified: Boolean(r.verified),
    helpful: Number(r.helpful ?? 0),
    images: Array.isArray(r.images) ? r.images.map((i) => resolveMediaUrl(i)) : undefined,
    createdAt: r.created_at,
  }
}

export function mapReturn(ret: BackendReturn): ReturnRequest {
  const amount =
    ret.refund?.amount ??
    (Array.isArray(ret.items) ? ret.items.reduce((s, it) => s + Number(it.refund_amount || 0), 0) : 0)

  return {
    id: ret.id,
    returnNumber: ret.return_number,
    orderId: ret.order_id,
    userId: ret.user_id,
    reason: ret.reason,
    reasonDetail: ret.reason_detail,
    status: ret.status as ReturnRequest['status'],
    amount: Number(amount),
    images: Array.isArray(ret.images) ? ret.images.map((i) => resolveMediaUrl(i)) : [],
    preferredPickupDate: ret.preferred_pickup_date,
    pickupScheduledAt: ret.pickup_scheduled_at,
    pickedUpAt: ret.picked_up_at,
    rejectionReason: ret.rejection_reason,
    items: Array.isArray(ret.items)
      ? ret.items.map((it) => ({
          id: it.id,
          orderItemId: it.order_item_id,
          productId: it.product_id,
          quantity: it.quantity,
          reason: it.reason,
          reasonDetail: it.reason_detail,
          refundAmount: Number(it.refund_amount ?? 0),
          restockEligible: Boolean(it.restock_eligible),
        }))
      : [],
    refund: ret.refund
      ? {
          id: ret.refund.id,
          refundNumber: ret.refund.refund_number,
          status: ret.refund.status,
          amount: Number(ret.refund.amount ?? 0),
          processedAt: ret.refund.processed_at,
        }
      : null,
    createdAt: ret.created_at,
    updatedAt: ret.updated_at,
  }
}

export function mapOffer(o: BackendOffer): Coupon {
  return {
    id: o.id,
    code: o.code,
    description: o.description || '',
    type: o.type,
    value: Number(o.value ?? 0),
    minOrderAmount: Number(o.min_order_amount ?? 0),
    maxDiscount: o.max_discount_amount ?? undefined,
    validUntil: o.valid_until,
    isActive: true,
  }
}

export function mapNotification(n: BackendNotification): Notification {
  return {
    id: n.id,
    type: (n.type || 'system') as Notification['type'],
    title: n.title,
    message: n.message,
    read: Boolean(n.read),
    link: n.link,
    createdAt: n.created_at,
  }
}

export function mapPublicSettings(raw?: Record<string, unknown> | null): StoreSettings {
  if (!raw) return DEFAULT_STORE_SETTINGS
  const general = (raw.general as Record<string, unknown> | undefined) || {}
  const shipping = (raw.shipping as Record<string, unknown> | undefined) || {}
  const features = (raw.features as Record<string, unknown> | undefined) || {}
  const flat = raw

  return {
    storeName:
      String(general.store_name || general.storeName || flat.storeName || DEFAULT_STORE_SETTINGS.storeName),
    currency: String(general.currency || flat.currency || DEFAULT_STORE_SETTINGS.currency),
    freeShippingThreshold: Number(
      shipping.free_shipping_threshold ??
        shipping.freeShippingThreshold ??
        flat.freeShippingThreshold ??
        DEFAULT_STORE_SETTINGS.freeShippingThreshold
    ),
    standardShippingCost: Number(
      shipping.standard_cost ?? shipping.standardCost ?? DEFAULT_STORE_SETTINGS.standardShippingCost
    ),
    expressShippingCost: Number(
      shipping.express_cost ?? shipping.expressCost ?? DEFAULT_STORE_SETTINGS.expressShippingCost
    ),
    supportEmail: String(
      general.support_email || general.supportEmail || flat.supportEmail || DEFAULT_STORE_SETTINGS.supportEmail
    ),
    supportPhone: String(
      general.support_phone || general.supportPhone || flat.supportPhone || DEFAULT_STORE_SETTINGS.supportPhone
    ),
    officeAddress: String(
      general.office_address || general.officeAddress || flat.officeAddress || DEFAULT_STORE_SETTINGS.officeAddress
    ),
    features: {
      cod: features.cod !== undefined ? Boolean(features.cod) : true,
      reviews: features.reviews !== undefined ? Boolean(features.reviews) : true,
      wishlist: features.wishlist !== undefined ? Boolean(features.wishlist) : true,
      guestCheckout: features.guest_checkout !== undefined ? Boolean(features.guest_checkout) : true,
    },
  }
}
