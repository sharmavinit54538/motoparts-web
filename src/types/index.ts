export interface BikeBrand {
  id: string
  slug?: string
  name: string
  logo: string
  models: BikeModel[]
}

export interface BikeModel {
  id: string
  slug?: string
  brandId: string
  name: string
  years: BikeYear[]
  image?: string
}

export interface BikeYear {
  id: string
  modelId: string
  year: number
  variants: BikeVariant[]
}

export interface BikeVariant {
  id: string
  slug?: string
  yearId: string
  name: string
  engine: string
  cc: number
}

export interface SavedBike {
  id: string
  userId?: string
  brandId: string
  brandName: string
  modelId: string
  modelName: string
  yearId: string
  year: number
  variantId: string
  variantName: string
  engine?: string | null
  cc?: number | null
  isPrimary: boolean
  nickname?: string | null
  registrationNumber?: string | null
  addedAt: Date | string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  icon: string
  parentId?: string | null
  subcategories?: Category[]
  productCount: number
}

export interface Brand {
  id: string
  slug?: string
  name: string
  logo: string
  description: string
  isOEM: boolean
  productCount: number
}

export interface Product {
  id: string
  sku: string
  slug?: string
  name: string
  description: string
  shortDescription: string
  brandId: string
  brandName: string
  categoryId: string
  categoryName: string
  subcategoryId?: string | null
  images: string[]
  price: number
  originalPrice: number
  discount: number
  stock: number
  isOEM: boolean
  isUniversalFit?: boolean
  oemPartNumber?: string
  specifications: Record<string, string>
  compatibleBikes: CompatibleBike[]
  tags: string[]
  rating: number
  reviewCount: number
  isNew: boolean
  isFeatured: boolean
  isBestSeller: boolean
  warrantyMonths: number
  createdAt: Date | string
  updatedAt: Date | string
}

export interface CompatibleBike {
  id?: string
  brandId: string
  brandName: string
  modelId: string
  modelName: string
  year: number
  variant: string
  compatibility: 'confirmed' | 'unverified' | 'incompatible'
}

export interface ProductReview {
  id: string
  productId: string
  userId: string
  userName: string
  userAvatar?: string
  rating: number
  title: string
  comment: string
  verified: boolean
  helpful: number
  images?: string[]
  createdAt: Date | string
}

export interface CartItem {
  id: string
  productId: string
  product: Product
  quantity: number
  selectedVariant?: string | null
  addedAt: Date | string
}

export interface Address {
  id: string
  userId: string
  type: 'home' | 'work' | 'other'
  name: string
  phone: string
  addressLine1: string
  addressLine2?: string
  landmark?: string
  city: string
  district?: string
  state: string
  country?: string
  pincode: string
  isDefault: boolean
  deliveryInstructions?: string
  isServiceable?: boolean
}

export interface Order {
  id: string
  orderNumber?: string
  userId: string
  items: OrderItem[]
  itemsCount?: number
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  couponCode?: string | null
  couponDiscount?: number
  deliveryMethod?: string | null
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  shippingAddress: Address
  billingAddress: Address
  trackingNumber?: string
  courierName?: string
  estimatedDelivery?: Date | string
  createdAt: Date | string
  updatedAt: Date | string
  timeline: OrderTimelineEvent[]
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productSku?: string
  productImage: string
  brandName: string
  quantity: number
  price: number
  total: number
  isReturned?: boolean
  returnedQuantity?: number
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'ready_for_pickup'
  | 'assigned'
  | 'picked_up'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'delivery_failed'
  | 'rescheduled'
  | 'cancelled'
  | 'return_requested'
  | 'return_approved'
  | 'return_rejected'
  | 'return_picked_up'
  | 'returned'

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'partially_refunded' | 'refunded'

export interface OrderTimelineEvent {
  id: string
  status: OrderStatus
  title: string
  description: string
  timestamp: Date | string
  completed: boolean
}

export interface Coupon {
  id: string
  code: string
  description: string
  type: 'percentage' | 'fixed'
  value: number
  minOrderAmount: number
  maxDiscount?: number
  validFrom?: Date | string
  validUntil: Date | string
  usageLimit?: number
  usedCount?: number
  isActive?: boolean
}

export interface WishlistItem {
  id: string
  userId?: string
  productId: string
  product: Product
  addedAt: Date | string
}

export interface RecentlyViewedItem {
  id: string
  userId: string
  productId: string
  product: Product
  viewedAt: Date | string
}

export interface Notification {
  id: string
  userId?: string
  type: 'order' | 'promotion' | 'system' | 'review' | 'delivery' | 'payment' | 'return'
  title: string
  message: string
  read: boolean
  link?: string | null
  createdAt: Date | string
}

export interface DeliveryProfileInfo {
  id: string
  employeeId: string
  phone: string
  vehicleType?: string | null
  vehicleNumber?: string | null
  isAvailable: boolean
}

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'admin' | 'delivery'
  status?: string
  emailVerified?: boolean
  avatarUrl?: string | null
  permissions?: string[]
  deliveryProfile?: DeliveryProfileInfo | null
  createdAt?: string
  lastLoginAt?: string | null
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  addresses: Address[]
  savedBikes: SavedBike[]
  wishlist: WishlistItem[]
  recentlyViewed: RecentlyViewedItem[]
  notifications: Notification[]
  createdAt: Date | string
}

export interface FilterState {
  brands: string[]
  models: string[]
  years: number[]
  categories: string[]
  manufacturers: string[]
  priceRange: [number, number]
  oemOnly: boolean
  availability: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock'
  rating: number
  discount: number
  warranty: number
}

export interface SortOption {
  value: string
  label: string
}

export interface PaginationState {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface SearchSuggestion {
  id: string
  type: 'product' | 'bike' | 'category' | 'brand' | 'sku' | 'oem'
  text: string
  image?: string | null
  count?: number
}

export interface AdminKPI {
  id: string
  label: string
  value: string | number
  change: number
  changeType: 'increase' | 'decrease'
  icon: string
  color: string
}

export interface ChartData {
  name: string
  value: number
  [key: string]: string | number
}

export interface TableColumn<T> {
  key: string
  header: string
  render?: (item: T) => React.ReactNode
  sortable?: boolean
  width?: string
}

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
  icon?: React.ReactNode
}

export interface ReturnRequest {
  id: string
  returnNumber?: string
  orderId: string
  userId: string
  customerName?: string
  reason: string
  reasonDetail?: string | null
  status:
    | 'requested'
    | 'approved'
    | 'rejected'
    | 'pickup_scheduled'
    | 'picked_up'
    | 'inspection_pending'
    | 'completed'
    | 'cancelled'
    | 'refunded'
  amount: number
  images?: string[]
  preferredPickupDate?: string | null
  pickupScheduledAt?: string | null
  pickedUpAt?: string | null
  rejectionReason?: string | null
  items?: Array<{
    id: string
    orderItemId: string
    productId: string
    quantity: number
    reason: string
    reasonDetail?: string | null
    refundAmount: number
    restockEligible: boolean
  }>
  refund?: {
    id: string
    refundNumber: string
    status: string
    amount: number
    processedAt?: string | null
  } | null
  createdAt: Date | string
  updatedAt?: Date | string
}

export interface StoreSettings {
  storeName: string
  currency: string
  freeShippingThreshold: number
  standardShippingCost?: number
  expressShippingCost?: number
  supportEmail: string
  supportPhone: string
  officeAddress: string
  features?: {
    cod?: boolean
    reviews?: boolean
    wishlist?: boolean
    guestCheckout?: boolean
  }
}
