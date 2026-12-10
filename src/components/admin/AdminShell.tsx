'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Award,
  Bike,
  GitMerge,
  Boxes,
  Warehouse,
  Truck,
  ShoppingBag,
  Users,
  Send,
  RotateCcw,
  Tag,
  Star,
  Image as ImageIcon,
  FileText,
  BarChart3,
  Shield,
  Settings,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react'

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Brands', href: '/admin/brands', icon: Award },
  { label: 'Motorcycles', href: '/admin/motorcycles', icon: Bike },
  { label: 'Compatibility', href: '/admin/compatibility', icon: GitMerge },
  { label: 'Inventory', href: '/admin/inventory', icon: Boxes },
  { label: 'Warehouses', href: '/admin/warehouses', icon: Warehouse },
  { label: 'Suppliers', href: '/admin/suppliers', icon: Truck },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Shipping', href: '/admin/shipping', icon: Send },
  { label: 'Returns', href: '/admin/returns', icon: RotateCcw },
  { label: 'Coupons', href: '/admin/coupons', icon: Tag },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Banners', href: '/admin/banners', icon: ImageIcon },
  { label: 'Content', href: '/admin/content', icon: FileText },
  { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { label: 'Roles', href: '/admin/roles', icon: Shield },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

export function AdminShell({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navContent = (
    <div className="flex h-full flex-col bg-dark text-white">
      <div className="flex h-14 items-center justify-between border-b border-dark-tertiary px-4">
        <Link href="/admin" className="font-heading text-lg font-extrabold tracking-wider">
          MOTO<span className="text-primary">ADMIN</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-text-secondary hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 rounded-button px-3 py-2 text-xs font-medium transition ${
                active
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:bg-dark-secondary hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
      <div className="border-t border-dark-tertiary p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-button px-3 py-2 text-xs text-text-secondary hover:bg-dark-secondary hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Storefront
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-light">
      <aside className="hidden lg:block w-60 shrink-0 border-r border-dark-tertiary">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex bg-dark/60 lg:hidden">
          <div className="w-64 h-full">{navContent}</div>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-light-white px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-button p-1.5 text-text-primary hover:bg-light lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-heading text-xl font-bold uppercase text-text-primary">{title}</h1>
          </div>
          <span className="badge-primary">Simulated Admin</span>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
