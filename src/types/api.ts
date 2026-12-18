export interface PaginationMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data: T
  meta?: PaginationMeta | null
  request_id?: string
}

export interface ApiErrorItem {
  field?: string | null
  message: string
  code: string
}

export interface ApiErrorResponse {
  success: false
  message: string
  error_code: string
  errors: ApiErrorItem[]
  details: Record<string, unknown>
  request_id: string
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------
export interface HealthCheckStatus {
  status: string
  version?: string
  environment?: string
  uptime_seconds?: number
  checks?: Record<string, string>
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export type BackendUserRole = 'customer' | 'admin' | 'delivery'

export interface BackendDeliveryProfile {
  id: string
  employee_id: string
  phone: string
  vehicle_type?: string | null
  vehicle_number?: string | null
  is_available: boolean
}

export interface BackendUser {
  id: string
  email: string
  name?: string | null
  phone?: string | null
  role: BackendUserRole
  status: string
  email_verified: boolean
  avatar_url?: string | null
  created_at?: string | null
  last_login_at?: string | null
  permissions?: string[]
  delivery_profile?: BackendDeliveryProfile | null
}

export interface SendOTPRequest {
  email: string
}

export interface OTPChallengeResponse {
  challenge_id: string
  expires_in_seconds: number
  resend_after_seconds: number
  dev_otp?: string
}

export interface VerifyOTPRequest {
  email: string
  otp: string
  challenge_id: string
}

export interface ResendOTPRequest {
  email: string
  challenge_id: string
}

export interface PasswordLoginRequest {
  email: string
  password: string
}

export interface AuthTokenBundle {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: BackendUser
  is_new_customer?: boolean
}

export interface RefreshTokenRequest {
  refresh_token: string
}

export interface RefreshTokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface LogoutRequest {
  refresh_token?: string | null
}

export interface ForgotPasswordRequest {
  email: string
  role?: BackendUserRole
}

export interface ResetPasswordRequest {
  token: string
  password: string
  confirm_password: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
  confirm_password: string
}

export interface AuthSessionItem {
  id: string
  device_info: string
  ip_address?: string | null
  created_at: string
  last_activity_at: string
  expires_at: string
}

// ---------------------------------------------------------------------------
// Customers & Addresses
// ---------------------------------------------------------------------------
export interface BackendCustomerProfile extends BackendUser {
  total_orders?: number
  total_spent?: number
  referral_code?: string | null
}

export interface CustomerProfileUpdateRequest {
  name?: string
  phone?: string
  avatar_url?: string
}

export interface BackendAddress {
  id: string
  user_id: string
  type: 'home' | 'work' | 'other'
  name: string
  phone: string
  address_line_1: string
  address_line_2?: string | null
  landmark?: string | null
  city: string
  district?: string | null
  state: string
  country: string
  pincode: string
  latitude?: number | null
  longitude?: number | null
  is_default: boolean
  delivery_instructions?: string | null
  is_serviceable: boolean
  created_at?: string
  updated_at?: string
}

export interface AddressCreateRequest {
  type?: 'home' | 'work' | 'other'
  name: string
  phone: string
  address_line_1: string
  address_line_2?: string | null
  landmark?: string | null
  city: string
  district?: string | null
  state: string
  country?: string
  pincode: string
  latitude?: number | null
  longitude?: number | null
  is_default?: boolean
  delivery_instructions?: string | null
}

export type AddressUpdateRequest = Partial<AddressCreateRequest>

export interface ServiceabilityCheckRequest {
  pincode: string
}

export interface ServiceabilityCheckResponse {
  pincode: string
  serviceable: boolean
  city?: string | null
  state?: string | null
  delivery_days: number
  delivery_days_max: number
  shipping_cost: number
  cod_available: boolean
}

// ---------------------------------------------------------------------------
// Bikes, Compatibility & Garage
// ---------------------------------------------------------------------------
export interface BackendBikeVariant {
  id: string
  slug?: string
  year_id: string
  name: string
  engine?: string | null
  cc?: number | null
}

export interface BackendBikeYear {
  id: string
  model_id: string
  year: number
  variants?: BackendBikeVariant[]
  variants_count?: number
}

export interface BackendBikeModel {
  id: string
  slug?: string
  brand_id: string
  name: string
  image?: string | null
  image_url?: string | null
  years?: BackendBikeYear[]
  years_count?: number
}

export interface BackendBikeBrand {
  id: string
  slug?: string
  name: string
  logo?: string | null
  logo_url?: string | null
  models?: BackendBikeModel[]
  models_count?: number
}

export interface CompatibilityCheckParams {
  product_id: string
  bike_brand_id: string
  bike_model_id: string
  bike_year: number
  bike_variant_id?: string
}

export interface CompatibilityCheckResponse {
  compatible: boolean
  status: 'confirmed' | 'unverified' | 'incompatible'
  message: string
  matched_variant?: {
    brand_id: string
    brand_name: string
    model_id: string
    model_name: string
    year: number
    variant?: string | null
  } | null
}

export interface BackendSavedBike {
  id: string
  brand_id: string
  brand_name: string
  model_id: string
  model_name: string
  year_id: string
  year: number
  variant_id: string
  variant_name: string
  engine?: string | null
  cc?: number | null
  is_primary: boolean
  nickname?: string | null
  registration_number?: string | null
  added_at: string
}

export interface GarageBikeCreateRequest {
  brand_id: string
  model_id: string
  year_id: string
  variant_id: string
  is_primary?: boolean
  nickname?: string
  registration_number?: string
  purchase_date?: string
}

// ---------------------------------------------------------------------------
// Catalog & Product Images
// ---------------------------------------------------------------------------
export interface BackendProductImageItem {
  filename: string
  storage_path: string
  url: string
  legacy_path: string
  alt_text: string
  display_order: number
  is_primary: boolean
  mime_type: string
  size_bytes: number
}

export interface BackendProductImageSet {
  frontend_id: string
  sku: string
  name: string
  primary_image: string
  image_count: number
  images: BackendProductImageItem[]
}

export interface BackendCompatibleBike {
  id?: string
  brand_id: string
  brand_name: string
  model_id: string
  model_name: string
  year?: number | null
  variant?: string | null
  compatibility: 'confirmed' | 'unverified' | 'incompatible'
}

export interface BackendProduct {
  id: string
  sku: string
  slug: string
  name: string
  short_description?: string | null
  description?: string | null
  brand_id: string
  brand_name: string
  category_id: string
  category_name: string
  subcategory_id?: string | null
  images: string[]
  price: number
  original_price: number
  discount: number
  discount_percentage: number
  stock: number
  min_stock_level?: number
  is_oem: boolean
  is_genuine_oem?: boolean
  is_universal_fit?: boolean
  oem_part_number?: string | null
  manufacturer_part_number?: string | null
  barcode?: string | null
  hsn_code?: string | null
  tax_rate?: number
  weight_grams?: number | null
  dimensions?: Record<string, unknown> | null
  return_eligible?: boolean
  return_window_days?: number
  is_active?: boolean
  rating: number
  review_count: number
  is_new: boolean
  is_featured: boolean
  is_best_seller: boolean
  warranty_months: number
  tags: string[]
  specifications?: Record<string, string>
  compatible_bikes?: BackendCompatibleBike[]
  cost_price?: number | null
  seo_meta?: {
    title?: string | null
    description?: string | null
    keywords?: string[] | null
  }
  created_at?: string
  updated_at?: string
}

export interface ProductListQuery {
  page?: number
  limit?: number
  search?: string
  category_id?: string
  brand_id?: string
  bike_brand_id?: string
  bike_model_id?: string
  bike_year?: number
  bike_variant_id?: string
  is_oem?: boolean
  in_stock_only?: boolean
  availability?: string
  min_price?: number
  max_price?: number
  min_rating?: number
  min_discount?: number
  min_warranty?: number
  sort?: string
  tags?: string
}

export interface BackendCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  icon?: string | null
  parent_id?: string | null
  product_count: number
  is_active?: boolean
  subcategories?: BackendCategory[]
}

export interface BackendBrand {
  id: string
  name: string
  slug: string
  logo_url?: string | null
  description?: string | null
  is_oem: boolean
  product_count: number
  is_active?: boolean
}

export interface BackendSearchSuggestion {
  id: string
  type: 'product' | 'bike' | 'category' | 'brand' | 'sku' | 'oem'
  text: string
  image?: string | null
  count?: number
}

// ---------------------------------------------------------------------------
// Cart & Wishlist
// ---------------------------------------------------------------------------
export interface BackendCartItem {
  id: string
  product_id: string
  product: BackendProduct
  quantity: number
  selected_variant?: string | null
  added_at: string
  price_at_add: number
  current_price: number
  stock_available: number
}

export interface BackendCart {
  id: string
  items: BackendCartItem[]
  saved_for_later: BackendProduct[]
  coupon_code?: string | null
  coupon_discount: number
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  item_count: number
  updated_at: string
}

export interface AddToCartRequest {
  product_id: string
  quantity?: number
  selected_variant?: string | null
}

export interface UpdateCartItemRequest {
  product_id: string
  quantity: number
}

export interface ApplyCouponRequest {
  code: string
}

export interface BackendWishlistItem {
  id: string
  product_id: string
  product: BackendProduct
  added_at: string
}

// ---------------------------------------------------------------------------
// Checkout, Orders & Payments
// ---------------------------------------------------------------------------
export interface CheckoutCalculateRequest {
  address_id?: string | null
  coupon_code?: string | null
  delivery_method?: 'standard' | 'express'
  payment_method?: 'upi' | 'card' | 'netbanking' | 'cod'
}

export interface CheckoutValidateRequest {
  address_id: string
  coupon_code?: string | null
  delivery_method?: 'standard' | 'express'
  payment_method?: 'upi' | 'card' | 'netbanking' | 'cod'
}

export interface CheckoutCalculationResponse {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  item_count: number
  breakdown: {
    items: Array<{ product_id: string; name: string; quantity: number; price: number; total: number }>
    coupon?: { code: string; type: string; value: number; discount: number } | null
    shipping: { method: string; cost: number }
    tax: { rate: number; taxable_amount: number; amount: number }
  }
}

export interface CheckoutValidationResponse {
  valid: boolean
  address: { id: string; name: string; city: string; state: string; pincode: string }
  delivery_serviceable: boolean
  estimated_delivery_date: string
  inventory_reserved: boolean
  reservation_expires_at?: string | null
}

export interface CreateOrderRequest {
  address_id: string
  billing_address_id?: string | null
  coupon_code?: string | null
  delivery_method?: 'standard' | 'express'
  payment_method?: 'upi' | 'card' | 'netbanking' | 'cod'
  notes?: string | null
  idempotency_key?: string
}

export interface BackendOrder {
  id: string
  order_number: string
  status: string
  payment_method: string
  payment_status: string
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  items_count?: number
  shipping_address?: {
    id: string
    name: string
    phone: string
    address_line_1: string
    address_line_2?: string | null
    city: string
    state: string
    pincode: string
  } | null
  billing_address?: {
    id: string
    name: string
    phone: string
    address_line_1: string
    address_line_2?: string | null
    city: string
    state: string
    pincode: string
  } | null
  tracking_number?: string | null
  courier_name?: string | null
  estimated_delivery_date?: string | null
  delivered_at?: string | null
  created_at: string
  updated_at?: string
  coupon_code?: string | null
  coupon_discount?: number
  delivery_method?: string | null
  cancellation_reason?: string | null
  cancellation_detail?: string | null
  notes?: string | null
  items?: Array<{
    id: string
    product_id: string
    product_name: string
    product_sku?: string
    product_image?: string | null
    brand_name: string
    category_name?: string
    quantity: number
    price: number
    original_price?: number
    total: number
    is_returned?: boolean
    returned_quantity?: number
  }>
  timeline?: Array<{
    id: string
    status: string
    title: string
    description: string
    timestamp: string
    completed: boolean
  }>
}

export interface BackendOrderTracking {
  order_id: string
  order_number: string
  status: string
  tracking_number?: string | null
  courier_name?: string | null
  estimated_delivery_date?: string | null
  delivered_at?: string | null
  timeline: Array<{
    id: string
    status: string
    title: string
    description: string
    timestamp: string
    completed: boolean
  }>
}

export interface BackendPaymentRecord {
  id: string
  order_id: string
  order_number?: string
  method: string
  status: string
  amount: number
  collected_amount?: number
  refunded_amount?: number
  paid_at?: string | null
  created_at?: string
}

// ---------------------------------------------------------------------------
// Delivery Partner
// ---------------------------------------------------------------------------
export interface BackendDeliveryAssignment {
  assignment_id: string
  order_id: string
  order_number: string
  assignment_status: string
  order_status: string
  payment_method: string
  payment_status: string
  cod_amount: number
  total_amount: number
  customer: {
    name: string
    phone: string
  }
  shipping_address?: {
    address_line_1: string
    address_line_2?: string | null
    city: string
    state: string
    pincode: string
    delivery_instructions?: string | null
    navigation_url?: string | null
  } | null
  items: Array<{
    product_name: string
    product_sku: string
    quantity: number
  }>
  assigned_at: string
  pickup_confirmed_at?: string | null
  out_for_delivery_at?: string | null
  delivered_at?: string | null
}

export interface BackendCashSettlement {
  id: string
  settlement_number: string
  period_start: string
  period_end: string
  total_collected: number
  total_refunded?: number
  net_amount: number
  status: string
  paid_at?: string | null
}

// ---------------------------------------------------------------------------
// Returns & Reviews
// ---------------------------------------------------------------------------
export type ReturnReason =
  | 'defective'
  | 'wrong_item'
  | 'not_as_described'
  | 'changed_mind'
  | 'size_fit_issue'
  | 'damaged_in_transit'
  | 'missing_parts'
  | 'other'

export interface BackendReturn {
  id: string
  return_number: string
  order_id: string
  user_id: string
  status: string
  reason: string
  reason_detail?: string | null
  images: string[]
  preferred_pickup_date?: string | null
  pickup_scheduled_at?: string | null
  picked_up_at?: string | null
  rejection_reason?: string | null
  items: Array<{
    id: string
    order_item_id: string
    product_id: string
    quantity: number
    reason: string
    reason_detail?: string | null
    refund_amount: number
    restock_eligible: boolean
  }>
  refund?: {
    id: string
    refund_number: string
    status: string
    amount: number
    processed_at?: string | null
  } | null
  created_at: string
  updated_at?: string
}

export interface BackendReview {
  id: string
  product_id: string
  user_id?: string
  user_name?: string
  user_avatar?: string | null
  rating: number
  title?: string | null
  comment?: string | null
  verified?: boolean
  helpful?: number
  images?: string[]
  is_approved?: boolean
  product_name?: string
  created_at: string
}

// ---------------------------------------------------------------------------
// Notifications, Storefront & Uploads
// ---------------------------------------------------------------------------
export interface BackendNotification {
  id: string
  type: string
  title: string
  message: string
  read: boolean
  link?: string | null
  created_at: string
}

export interface BackendBanner {
  id: string
  title?: string | null
  subtitle?: string | null
  image_url: string
  mobile_image_url?: string | null
  link_url?: string | null
  link_text?: string | null
  position: string
  display_order?: number
  is_active?: boolean
}

export interface BackendOffer {
  id: string
  code: string
  description?: string | null
  type: 'percentage' | 'fixed'
  value: number
  min_order_amount: number
  max_discount_amount?: number | null
  valid_until: string
}

export interface BackendCMSPage {
  id: string
  title: string
  slug: string
  content?: string
  excerpt?: string | null
  meta_title?: string | null
  meta_description?: string | null
  is_published?: boolean
  updated_at: string
}

export interface UploadedFileData {
  url: string
  path: string
  size: number
  mime_type: string
  width?: number | null
  height?: number | null
}

// ---------------------------------------------------------------------------
// Admin Types
// ---------------------------------------------------------------------------
export interface AdminDashboardResponse {
  kpis: {
    total_revenue: number
    today_revenue: number
    total_orders: number
    pending_orders: number
    delivered_orders: number
    total_customers: number
    low_stock_products: number
    pending_returns: number
  }
  recent_orders: BackendOrder[]
  low_stock_alerts: Array<{
    product_id: string
    sku: string
    name: string
    stock: number
  }>
  period: string
}
