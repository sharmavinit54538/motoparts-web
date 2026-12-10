'use client'

import Link from 'next/link'
import { Package, MapPin, RotateCcw, Bike, Heart, Headphones, LogOut, User } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function AccountPage() {
  const { user, orders, addresses, logout } = useAuthStore()

  const cards = [
    { title: 'My Orders', desc: `${orders.length} orders placed`, href: '/account/orders', icon: Package },
    { title: 'Saved Addresses', desc: `${addresses.length} delivery addresses`, href: '/account/addresses', icon: MapPin },
    { title: 'My Garage', desc: 'Manage saved motorcycles', href: '/garage', icon: Bike },
    { title: 'Wishlist', desc: 'Saved spare parts', href: '/wishlist', icon: Heart },
    { title: 'Returns & Refunds', desc: 'Track return requests', href: '/account/returns', icon: RotateCcw },
    { title: 'Customer Support', desc: '24/7 rider help center', href: '/support', icon: Headphones },
  ]

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'My Account' }]} />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-light-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
                {user ? user.name : 'Guest Rider'}
              </h1>
              <p className="text-sm text-text-secondary">
                {user ? `${user.email} · ${user.phone}` : 'Sign in to sync your garage & orders'}
              </p>
            </div>
          </div>
          {user ? (
            <button type="button" onClick={logout} className="btn-outline text-xs">
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          ) : (
            <Link href="/login" className="btn-primary text-xs">Sign In</Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Link key={c.href} href={c.href} className="card flex items-start gap-4 border border-border p-5 hover:border-primary">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-button bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-text-primary">{c.title}</h2>
                  <p className="text-xs text-text-secondary">{c.desc}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </StorefrontShell>
  )
}
