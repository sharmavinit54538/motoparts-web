import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Address, Order } from '@/types'
import { MOCK_ORDERS } from '@/data/admin'

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'admin'
}

interface AuthState {
  user: UserProfile | null
  isAdminAuthenticated: boolean
  addresses: Address[]
  orders: Order[]
  login: (email: string, name?: string) => void
  logout: () => void
  loginAdmin: () => void
  logoutAdmin: () => void
  addAddress: (address: Omit<Address, 'id' | 'userId'>) => void
  removeAddress: (id: string) => void
  setDefaultAddress: (id: string) => void
  placeOrder: (order: Order) => void
}

const DEFAULT_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    userId: 'cust-001',
    type: 'home',
    name: 'Aarav Sharma',
    phone: '+91 98100 12345',
    addressLine1: '42, 100 Feet Road, Indiranagar',
    addressLine2: 'Near Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    isDefault: true,
  },
  {
    id: 'addr-2',
    userId: 'cust-001',
    type: 'work',
    name: 'Aarav Sharma',
    phone: '+91 98100 12345',
    addressLine1: 'Tower B, Embassy Tech Village, Outer Ring Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560103',
    isDefault: false,
  },
]

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: {
        id: 'cust-001',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.in',
        phone: '+91 98100 12345',
        role: 'customer',
      },
      isAdminAuthenticated: true,
      addresses: DEFAULT_ADDRESSES,
      orders: MOCK_ORDERS.slice(0, 6),

      login: (email, name) =>
        set({
          user: {
            id: 'cust-001',
            name: name || email.split('@')[0],
            email,
            phone: '+91 98100 12345',
            role: 'customer',
          },
        }),

      logout: () => set({ user: null }),

      loginAdmin: () => set({ isAdminAuthenticated: true }),
      logoutAdmin: () => set({ isAdminAuthenticated: false }),

      addAddress: (address) =>
        set((state) => {
          const newAddr: Address = {
            ...address,
            id: `addr-${Date.now()}`,
            userId: state.user?.id || 'guest',
          }
          const list = newAddr.isDefault
            ? state.addresses.map((a) => ({ ...a, isDefault: false }))
            : state.addresses
          return { addresses: [...list, newAddr] }
        }),

      removeAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.filter((a) => a.id !== id),
        })),

      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        })),

      placeOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),
    }),
    { name: 'motoparts-auth' }
  )
)
