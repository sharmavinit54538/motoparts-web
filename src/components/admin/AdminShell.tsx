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
  LogOut,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { StoreBootstrap } from '@/components/layout/StoreBootstrap'
import { useAuthStore } from '@/store/useAuthStore'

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
  const { user, hasAdmin, isLoaded, login, setupAdmin, logout } = useAuthStore()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const res = await login(email, password)
    setSubmitting(false)
    if (!res.ok) {
      toast.error(res.error || 'Invalid admin credentials')
      return
    }
    if (res.user?.role !== 'admin') {
      toast.error('This account does not have admin access')
      return
    }
    toast.success('Signed in to MOTOADMIN')
  }

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Admin password must be at least 8 characters')
      return
    }
    setSubmitting(true)
    const res = await setupAdmin({ name: name.trim(), email: email.trim(), phone: phone.trim(), password })
    setSubmitting(false)
    if (!res.ok) {
      toast.error(res.error || 'Admin setup failed')
      return
    }
    toast.success('Administrator account created and signed in')
  }

  const handleSignOut = async () => {
    await logout()
    toast.success('Signed out')
  }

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
    <>
      <StoreBootstrap />
      {!isLoaded ? (
        <div className="flex min-h-screen items-center justify-center bg-light p-6 text-sm text-text-secondary">
          Loading admin console...
        </div>
      ) : !user || user.role !== 'admin' ? (
        <div className="flex min-h-screen items-center justify-center bg-light p-4">
          <div className="w-full max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <span className="font-heading text-xl font-extrabold uppercase text-text-primary">
                  MOTO<span className="text-primary">ADMIN</span>
                </span>
              </div>
              <Link href="/" className="text-xs text-text-secondary hover:text-primary">
                Storefront
              </Link>
            </div>

            {user ? (
              <div className="space-y-4">
                <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
                  Admin Access Required
                </h1>
                <p className="text-xs text-text-secondary">
                  You are signed in as <strong>{user.email}</strong> ({user.role}). Sign out to log in with an administrator account.
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={handleSignOut} className="btn-primary text-xs">
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                  <Link href="/" className="btn-outline text-xs">Return Home</Link>
                </div>
              </div>
            ) : !hasAdmin ? (
              <form onSubmit={handleSetupAdmin} className="space-y-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
                    Initial Admin Setup
                  </h1>
                  <p className="mt-1 text-xs text-text-secondary">
                    No administrator exists yet. Create the first store administrator account below.
                  </p>
                </div>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Administrator Name" className="input" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" className="input" />
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" className="input" />
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 8 characters)"
                  className="input"
                />
                <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                  {submitting ? 'Creating Admin...' : 'Create Administrator Account'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
                    Admin Sign In
                  </h1>
                  <p className="mt-1 text-xs text-text-secondary">
                    Sign in with your administrator email and password.
                  </p>
                </div>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" className="input" />
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input" />
                <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                  {submitting ? 'Signing In...' : 'Sign In to Admin'}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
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
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1 rounded-button bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  {user.name}
                </span>
                <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-error">
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </header>

            <main className="flex-1 p-4 md:p-6">{children}</main>
          </div>
        </div>
      )}
    </>
  )
}
