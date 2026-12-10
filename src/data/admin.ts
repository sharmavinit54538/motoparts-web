import { Order, OrderStatus, ProductReview, Coupon } from '@/types'
import { PRODUCTS } from './products'

export interface MockCustomer {
  id: string
  name: string
  email: string
  phone: string
  city: string
  state: string
  ordersCount: number
  totalSpent: number
  joinedAt: string
  status: 'active' | 'blocked'
}

export interface MockSupplier {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  city: string
  categories: string[]
  leadTimeDays: number
  rating: number
  status: 'active' | 'inactive'
}

export interface MockWarehouse {
  id: string
  name: string
  code: string
  city: string
  state: string
  capacityPercent: number
  totalSkus: number
  manager: string
}

const CITIES = [
  ['Bengaluru', 'Karnataka'],
  ['Mumbai', 'Maharashtra'],
  ['Pune', 'Maharashtra'],
  ['Delhi', 'Delhi'],
  ['Chennai', 'Tamil Nadu'],
  ['Hyderabad', 'Telangana'],
  ['Kochi', 'Kerala'],
  ['Chandigarh', 'Punjab'],
  ['Jaipur', 'Rajasthan'],
  ['Ahmedabad', 'Gujarat'],
]

const NAMES = [
  'Aarav Sharma', 'Rohan Verma', 'Vikramaditya Nair', 'Karthik Iyer', 'Siddharth Joshi',
  'Ananya Kulkarni', 'Devansh Patel', 'Pranav Menon', 'Nikhil Deshmukh', 'Arjun Reddy',
  'Kabir Malhotra', 'Ishaan Bhat', 'Meera Krishnan', 'Rahul Chatterjee', 'Aditya Kapoor',
  'Suresh Raina', 'Tanvi Hegde', 'Varun Sengupta', 'Kunal Bansal', 'Deepak Thakur',
]

export const MOCK_CUSTOMERS: MockCustomer[] = NAMES.map((name, i) => {
  const [city, state] = CITIES[i % CITIES.length]
  return {
    id: `cust-${String(i + 1).padStart(3, '0')}`,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.in`,
    phone: `+91 98${String(10000000 + i * 345678).slice(0, 8)}`,
    city,
    state,
    ordersCount: (i % 6) + 1,
    totalSpent: 2450 + i * 1890,
    joinedAt: `2026-0${(i % 9) + 1}-${String((i % 27) + 1).padStart(2, '0')}`,
    status: i === 17 ? 'blocked' : 'active',
  }
})

const ORDER_STATUSES: OrderStatus[] = [
  'pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'delivered', 'cancelled', 'returned',
]

export const MOCK_ORDERS: Order[] = Array.from({ length: 30 }, (_, i) => {
  const prod1 = PRODUCTS[i % PRODUCTS.length]
  const prod2 = PRODUCTS[(i + 5) % PRODUCTS.length]
  const cust = MOCK_CUSTOMERS[i % MOCK_CUSTOMERS.length]
  const status = ORDER_STATUSES[i % ORDER_STATUSES.length]
  const subtotal = prod1.price + (i % 2 === 0 ? prod2.price : 0)
  const discount = i % 3 === 0 ? Math.round(subtotal * 0.1) : 0
  const shipping = subtotal > 1999 ? 0 : 99
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + shipping + tax
  const created = new Date(2026, 10, (i % 28) + 1)

  return {
    id: `ORD-2026-${String(1001 + i)}`,
    userId: cust.id,
    items: [
      {
        id: `oi-${i}-1`,
        productId: prod1.id,
        productName: prod1.name,
        productImage: prod1.images[0],
        brandName: prod1.brandName,
        quantity: 1,
        price: prod1.price,
        total: prod1.price,
      },
      ...(i % 2 === 0
        ? [
            {
              id: `oi-${i}-2`,
              productId: prod2.id,
              productName: prod2.name,
              productImage: prod2.images[0],
              brandName: prod2.brandName,
              quantity: 1,
              price: prod2.price,
              total: prod2.price,
            },
          ]
        : []),
    ],
    subtotal,
    discount,
    shipping,
    tax,
    total,
    status,
    paymentMethod: (['upi', 'card', 'netbanking', 'cod'] as const)[i % 4],
    paymentStatus: status === 'cancelled' ? 'refunded' : status === 'pending' ? 'pending' : 'paid',
    shippingAddress: {
      id: `addr-${i}`,
      userId: cust.id,
      type: 'home',
      name: cust.name,
      phone: cust.phone,
      addressLine1: `${12 + i}, Indiranagar 100ft Road`,
      city: cust.city,
      state: cust.state,
      pincode: `5600${String(10 + (i % 80))}`,
      isDefault: true,
    },
    billingAddress: {
      id: `addr-${i}`,
      userId: cust.id,
      type: 'home',
      name: cust.name,
      phone: cust.phone,
      addressLine1: `${12 + i}, Indiranagar 100ft Road`,
      city: cust.city,
      state: cust.state,
      pincode: `5600${String(10 + (i % 80))}`,
      isDefault: true,
    },
    trackingNumber: `BD${884200 + i}IN`,
    estimatedDelivery: new Date(created.getTime() + 4 * 86400000),
    createdAt: created,
    updatedAt: created,
    timeline: [
      { id: 't1', status: 'pending', title: 'Order Placed', description: 'Order received at MOTOPARTS', timestamp: created, completed: true },
      { id: 't2', status: 'confirmed', title: 'Payment & Stock Confirmed', description: 'Verified at Bengaluru Hub', timestamp: created, completed: status !== 'pending' },
      { id: 't3', status: 'shipped', title: 'Dispatched via BlueDart', description: `AWB: BD${884200 + i}IN`, timestamp: created, completed: ['shipped', 'out_for_delivery', 'delivered'].includes(status) },
      { id: 't4', status: 'delivered', title: 'Delivered', description: 'Handed over to customer', timestamp: created, completed: status === 'delivered' },
    ],
  }
})

export const MOCK_SUPPLIERS: MockSupplier[] = [
  { id: 'sup-01', name: 'Brembo India Distributors', contactPerson: 'Marco Bellini', email: 'orders@brembo-in.example', phone: '+91 22 4001 1122', city: 'Pune', categories: ['Brake Parts'], leadTimeDays: 3, rating: 4.9, status: 'active' },
  { id: 'sup-02', name: 'Motul Lubricants West', contactPerson: 'Rajesh Khanna', email: 'supply@motulwest.example', phone: '+91 22 4002 2233', city: 'Mumbai', categories: ['Lubricants'], leadTimeDays: 2, rating: 4.8, status: 'active' },
  { id: 'sup-03', name: 'LGB Rolon OEM Division', contactPerson: 'Senthil Kumar', email: 'oem@lgbrolon.example', phone: '+91 422 254 8899', city: 'Coimbatore', categories: ['Chain and Sprocket'], leadTimeDays: 4, rating: 4.7, status: 'active' },
  { id: 'sup-04', name: 'NGK Spark Plugs India', contactPerson: 'Kenji Sato', email: 'b2b@ngkindia.example', phone: '+91 124 411 9000', city: 'Gurugram', categories: ['Electrical Parts'], leadTimeDays: 3, rating: 4.9, status: 'active' },
  { id: 'sup-05', name: 'Royal Enfield Genuine Spares', contactPerson: 'Karthik Subramanian', email: 'spares@re-oem.example', phone: '+91 44 4223 7700', city: 'Chennai', categories: ['Engine Parts', 'Body Parts'], leadTimeDays: 5, rating: 4.8, status: 'active' },
  { id: 'sup-06', name: 'Bajaj-KTM Genuine Parts Hub', contactPerson: 'Amitabh Kulkarni', email: 'parts@ktmbajaj.example', phone: '+91 20 2747 5800', city: 'Chakan', categories: ['Clutch Parts', 'Suspension'], leadTimeDays: 3, rating: 4.8, status: 'active' },
  { id: 'sup-07', name: 'BMC Performance Imports', contactPerson: 'Vikram Sethi', email: 'imports@bmc-in.example', phone: '+91 11 4600 3311', city: 'New Delhi', categories: ['Air Filters'], leadTimeDays: 6, rating: 4.7, status: 'active' },
  { id: 'sup-08', name: 'Bosch Two-Wheeler Systems', contactPerson: 'Suresh Menon', email: 'tw@boschin.example', phone: '+91 80 6752 4400', city: 'Bengaluru', categories: ['Fuel System', 'Headlights'], leadTimeDays: 2, rating: 4.9, status: 'active' },
  { id: 'sup-09', name: 'Amara Raja Batteries', contactPerson: 'Prakash Rao', email: 'amaron@amararaja.example', phone: '+91 40 2313 9000', city: 'Tirupati', categories: ['Batteries'], leadTimeDays: 3, rating: 4.6, status: 'active' },
  { id: 'sup-10', name: 'SKF Automotive Bearings', contactPerson: 'Neha Deshpande', email: 'auto@skfindia.example', phone: '+91 20 6611 2500', city: 'Pune', categories: ['Bearings'], leadTimeDays: 4, rating: 4.8, status: 'inactive' },
]

export const MOCK_WAREHOUSES: MockWarehouse[] = [
  { id: 'wh-blr', name: 'Bengaluru Central Hub', code: 'BLR-01', city: 'Bengaluru', state: 'Karnataka', capacityPercent: 78, totalSkus: 1420, manager: 'Raghavendra Rao' },
  { id: 'wh-pun', name: 'Pune West Distribution', code: 'PUN-02', city: 'Pune', state: 'Maharashtra', capacityPercent: 64, totalSkus: 980, manager: 'Snehal Patil' },
  { id: 'wh-del', name: 'Delhi NCR North Hub', code: 'DEL-03', city: 'Gurugram', state: 'Haryana', capacityPercent: 82, totalSkus: 1150, manager: 'Harpreet Singh' },
  { id: 'wh-chn', name: 'Chennai South Port Hub', code: 'CHN-04', city: 'Chennai', state: 'Tamil Nadu', capacityPercent: 55, totalSkus: 760, manager: 'Murugan Nathan' },
]

export const MOCK_COUPONS: Coupon[] = [
  { id: 'cpn-1', code: 'RIDE10', description: '10% off on orders above ₹1,499', type: 'percentage', value: 10, minOrderAmount: 1499, maxDiscount: 500, validFrom: new Date('2026-01-01'), validUntil: new Date('2026-12-31'), usageLimit: 1000, usedCount: 342, isActive: true },
  { id: 'cpn-2', code: 'MOTO250', description: 'Flat ₹250 off on orders above ₹2,499', type: 'fixed', value: 250, minOrderAmount: 2499, validFrom: new Date('2026-01-01'), validUntil: new Date('2026-12-31'), usageLimit: 500, usedCount: 128, isActive: true },
  { id: 'cpn-3', code: 'TRACK15', description: '15% off on Brembo & Akrapovic', type: 'percentage', value: 15, minOrderAmount: 4999, maxDiscount: 2000, validFrom: new Date('2026-01-01'), validUntil: new Date('2026-12-31'), usageLimit: 200, usedCount: 64, isActive: true },
]

export const MOCK_REVIEWS: ProductReview[] = [
  { id: 'rev-1', productId: 'prod-01', userId: 'cust-001', userName: 'Aarav Sharma', rating: 5, title: 'Incredible bite and zero fade', comment: 'Installed on my 2024 390 Duke before a Nandi Hills ride. The initial bite is night-and-day better than stock.', verified: true, helpful: 24, createdAt: new Date('2026-11-12') },
  { id: 'rev-2', productId: 'prod-01', userId: 'cust-002', userName: 'Rohan Verma', rating: 5, title: 'Genuine Brembo packaging', comment: 'Verified hologram on the box. Fast 2-day delivery to Mumbai.', verified: true, helpful: 15, createdAt: new Date('2026-11-18') },
  { id: 'rev-3', productId: 'prod-02', userId: 'cust-003', userName: 'Vikramaditya Nair', rating: 5, title: 'Smoother gearshifts immediately', comment: 'Used Motul 7100 10W-50 for my 3,000km service. Engine runs noticeably cooler in traffic.', verified: true, helpful: 31, createdAt: new Date('2026-11-20') },
  { id: 'rev-4', productId: 'prod-03', userId: 'cust-004', userName: 'Karthik Iyer', rating: 4, title: 'Solid brass X-ring kit', comment: 'Zero chain slap on my Classic 350. Great value compared to showroom.', verified: true, helpful: 12, createdAt: new Date('2026-11-25') },
]

export const SALES_ANALYTICS = [
  { month: 'Jul', revenue: 425000, orders: 142 },
  { month: 'Aug', revenue: 489000, orders: 168 },
  { month: 'Sep', revenue: 512000, orders: 179 },
  { month: 'Oct', revenue: 648000, orders: 224 },
  { month: 'Nov', revenue: 734000, orders: 256 },
  { month: 'Dec', revenue: 812000, orders: 289 },
]
