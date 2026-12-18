export interface BikeBrand {
  id: string
  name: string
  logo: string
  models: BikeModel[]
}

export interface BikeModel {
  id: string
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
  yearId: string
  name: string
  engine: string
  cc: number
}

export interface SavedBike {
  id: string
  userId: string
  brandId: string
  brandName: string
  modelId: string
  modelName: string
  yearId: string
  year: number
  variantId: string
  variantName: string
  isPrimary: boolean
  addedAt: Date
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  icon: string
  parentId?: string
  subcategories?: Category[]
  productCount: number
}

export interface Brand {
  id: string
  name: string
  logo: string
  description: string
  isOEM: boolean
  productCount: number
}

export interface Product {
  id: string
  sku: string
  name: string
  description: string
  shortDescription: string
  brandId: string
  brandName: string
  categoryId: string
  categoryName: string
  subcategoryId?: string
  images: string[]
  price: number
  originalPrice: number
  discount: number
  stock: number
  isOEM: boolean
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
  createdAt: Date
  updatedAt: Date
}

export interface CompatibleBike {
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
  createdAt: Date
}

export interface CartItem {
  id: string
  productId: string
  product: Product
  quantity: number
  selectedVariant?: string
  addedAt: Date
}

export interface Address {
  id: string
  userId: string
  type: 'home' | 'work' | 'other'
  name: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  isDefault: boolean
}

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  shippingAddress: Address
  billingAddress: Address
  trackingNumber?: string
  estimatedDelivery?: Date
  createdAt: Date
  updatedAt: Date
  timeline: OrderTimelineEvent[]
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productImage: string
  brandName: string
  quantity: number
  price: number
  total: number
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned'

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface OrderTimelineEvent {
  id: string
  status: OrderStatus
  title: string
  description: string
  timestamp: Date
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
  validFrom: Date
  validUntil: Date
  usageLimit: number
  usedCount: number
  isActive: boolean
}

export interface WishlistItem {
  id: string
  userId: string
  productId: string
  product: Product
  addedAt: Date
}

export interface RecentlyViewedItem {
  id: string
  userId: string
  productId: string
  product: Product
  viewedAt: Date
}

export interface Notification {
  id: string
  userId: string
  type: 'order' | 'promotion' | 'system' | 'review'
  title: string
  message: string
  read: boolean
  link?: string
  createdAt: Date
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
  createdAt: Date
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
  image?: string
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
  orderId: string
  userId: string
  customerName: string
  reason: string
  status: 'requested' | 'approved' | 'picked_up' | 'refunded' | 'rejected'
  amount: number
  createdAt: Date | string
}

export interface StoreSettings {
  storeName: string
  currency: string
  freeShippingThreshold: number
  supportEmail: string
  supportPhone: string
  officeAddress: string
}
