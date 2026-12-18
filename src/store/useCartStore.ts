import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem, Product } from '@/types'
import { MOCK_COUPONS } from '@/data/admin'

export interface CartTotals {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  itemCount: number
}

/** Computes cart pricing totals and item count from cart items and an optional coupon code. */
export function calculateCartTotals(items: CartItem[], couponCode: string | null): CartTotals {
  const safeItems = Array.isArray(items) ? items : []
  const subtotal = safeItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const itemCount = safeItems.reduce((sum, i) => sum + i.quantity, 0)
  let discount = 0
  if (couponCode) {
    const coupon = MOCK_COUPONS.find((c) => c.code === couponCode)
    if (coupon && subtotal >= coupon.minOrderAmount) {
      discount =
        coupon.type === 'percentage'
          ? Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || Infinity)
          : coupon.value
    }
  }
  const shipping = subtotal === 0 || subtotal >= 1999 ? 0 : 99
  const tax = Math.round(Math.max(0, subtotal - discount) * 0.18)
  const total = Math.max(0, subtotal - discount + shipping + tax)
  return { subtotal, discount, shipping, tax, total, itemCount }
}

interface CartState {
  items: CartItem[]
  savedForLater: Product[]
  couponCode: string | null
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  saveForLater: (productId: string) => void
  moveToCart: (productId: string) => void
  applyCoupon: (code: string) => { ok: boolean; message: string }
  removeCoupon: () => void
  clearCart: () => void
  getTotals: () => CartTotals
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      savedForLater: [],
      couponCode: null,
      isDrawerOpen: false,

      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(1, product.stock)) }
                  : i
              ),
              isDrawerOpen: true,
            }
          }
          const newItem: CartItem = {
            id: `cart-${product.id}`,
            productId: product.id,
            product,
            quantity,
            addedAt: new Date(),
          }
          return { items: [...state.items, newItem], isDrawerOpen: true }
        })
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.productId !== productId)
              : state.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
        })),

      saveForLater: (productId) =>
        set((state) => {
          const item = state.items.find((i) => i.productId === productId)
          if (!item) return state
          const alreadySaved = state.savedForLater.some((p) => p.id === productId)
          return {
            items: state.items.filter((i) => i.productId !== productId),
            savedForLater: alreadySaved ? state.savedForLater : [...state.savedForLater, item.product],
          }
        }),

      moveToCart: (productId) => {
        const prod = get().savedForLater.find((p) => p.id === productId)
        if (!prod) return
        set((state) => ({
          savedForLater: state.savedForLater.filter((p) => p.id !== productId),
        }))
        get().addItem(prod, 1)
      },

      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase()
        const coupon = MOCK_COUPONS.find((c) => c.code === normalized && c.isActive)
        if (!coupon) {
          return { ok: false, message: 'Invalid or expired coupon code' }
        }
        const { subtotal } = get().getTotals()
        if (subtotal < coupon.minOrderAmount) {
          return { ok: false, message: `Minimum order ₹${coupon.minOrderAmount} required` }
        }
        set({ couponCode: normalized })
        return { ok: true, message: `Coupon ${normalized} applied!` }
      },

      removeCoupon: () => set({ couponCode: null }),

      clearCart: () => set({ items: [], couponCode: null }),

      getTotals: () => {
        const { items, couponCode } = get()
        return calculateCartTotals(items, couponCode)
      },
    }),
    {
      name: 'motoparts-cart',
      partialize: (state) => ({
        items: state.items,
        savedForLater: state.savedForLater,
        couponCode: state.couponCode,
      }),
      merge: (persisted, current) => {
        const p = (persisted as Partial<CartState>) || {}
        return {
          ...current,
          ...p,
          items: Array.isArray(p.items) ? p.items : current.items,
          savedForLater: Array.isArray(p.savedForLater) ? p.savedForLater : current.savedForLater,
          isDrawerOpen: false,
        }
      },
    }
  )
)
