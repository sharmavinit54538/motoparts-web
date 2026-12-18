'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, LayoutGrid, Bike, ShoppingCart, User } from 'lucide-react'
import { useAppSelector } from '@/redux/hooks'

export function MobileBottomNav() {
  const pathname = usePathname()
  const itemsInCart = useAppSelector((s) => s.cart.items)
  const itemCount = itemsInCart.reduce((sum, i) => sum + i.quantity, 0)

  const items = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Categories', href: '/categories', icon: LayoutGrid },
    { label: 'Garage', href: '/garage', icon: Bike },
    { label: 'Cart', href: '/cart', icon: ShoppingCart, badge: itemCount },
    { label: 'Account', href: '/account', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-border bg-light-white px-2 shadow-drawer lg:hidden">
      {items.map((item) => {
        const Icon = item.icon
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-[11px] font-medium transition ${
              active ? 'text-primary' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="absolute right-0.5 top-0 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
