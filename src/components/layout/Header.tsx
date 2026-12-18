'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Search,
  MapPin,
  User,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  Clock,
  Wrench,
  LayoutGrid,
} from 'lucide-react'
import { toast } from 'sonner'
import { Category, Product } from '@/types'
import { useCartStore, calculateCartTotals } from '@/store/useCartStore'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useSearchStore } from '@/store/useSearchStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useMetaStore } from '@/store/useMetaStore'

const NAV_LINKS = [
  { label: 'Spare Parts', href: '/shop' },
  { label: 'Accessories', href: '/categories/riding-accessories' },
  { label: 'Shop by Brand', href: '/brands' },
  { label: 'Parts Explorer', href: '/parts-explorer' },
  { label: 'Performance', href: '/shop?type=aftermarket' },
  { label: 'New Arrivals', href: '/shop?sort=newest' },
  { label: 'Offers', href: '/offers' },
]

export function Header({ categories: propCategories }: { categories?: Category[] }) {
  const router = useRouter()
  const storeCategories = useMetaStore((s) => s.categories)
  const categories = propCategories?.length ? propCategories : storeCategories
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const serverTotals = useCartStore((s) => s.totals)
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen)
  const wishlistCount = useWishlistStore((s) => s.productIds.length)
  const recentSearches = useSearchStore((s) => s.recentSearches)
  const addRecentSearch = useSearchStore((s) => s.addRecentSearch)
  const deliveryLocation = useSearchStore((s) => s.deliveryLocation)
  const deliveryPincode = useSearchStore((s) => s.deliveryPincode)
  const setDeliveryLocation = useSearchStore((s) => s.setDeliveryLocation)
  const user = useAuthStore((s) => s.user)

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const [pinInput, setPinInput] = useState(deliveryPincode)
  const [pinChecking, setPinChecking] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  const { itemCount } = calculateCartTotals(items, couponCode, serverTotals)

  useEffect(() => {
    setPinInput(deliveryPincode)
  }, [deliveryPincode])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setSuggestions([])
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setSearchLoading(true)
      try {
        const res = await fetch(`/api/catalog/products?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = await res.json()
          setSuggestions(Array.isArray(data.products) ? data.products.slice(0, 5) : [])
        }
      } catch {
        // aborted or transient
      } finally {
        setSearchLoading(false)
      }
    }, 180)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const handleApplyPincode = async () => {
    const clean = pinInput.trim()
    if (!/^\d{6}$/.test(clean)) {
      toast.error('Please enter a valid 6-digit PIN code')
      return
    }
    setPinChecking(true)
    try {
      const res = await fetch(`/api/pincode?code=${encodeURIComponent(clean)}`)
      const data = await res.json()
      if (!res.ok || !data.serviceable) {
        toast.error(data.error || 'PIN code is not serviceable')
        return
      }
      setDeliveryLocation(data.hubCity || data.city || 'India', clean)
      setLocationOpen(false)
      toast.success(data.etaText || `Delivery set to ${clean}`)
    } catch {
      toast.error('Unable to verify PIN code')
    } finally {
      setPinChecking(false)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    addRecentSearch(query.trim())
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-dark text-white shadow-md">
      <div className="border-b border-dark-tertiary">
        <div className="container-main flex h-14 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-button p-1.5 text-white hover:bg-dark-secondary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-button bg-primary font-heading text-lg font-extrabold text-white">
                M
              </div>
              <span className="font-heading text-xl font-extrabold tracking-wider text-white">
                MOTO<span className="text-primary">PARTS</span>
              </span>
            </Link>

            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setLocationOpen(!locationOpen)}
                className="flex items-center gap-1.5 rounded-button px-2.5 py-1.5 text-xs text-text-secondary hover:bg-dark-secondary hover:text-white transition"
              >
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span>
                  {deliveryPincode ? (
                    <>
                      Deliver to <strong className="text-white">{deliveryLocation}</strong> ({deliveryPincode})
                    </>
                  ) : (
                    'Set delivery PIN'
                  )}
                </span>
              </button>
              {locationOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-card border border-dark-tertiary bg-dark-secondary p-3 shadow-xl z-50">
                  <p className="mb-2 text-xs font-medium text-white">Enter Delivery PIN Code</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="6-digit PIN"
                      className="w-full rounded-button border border-dark-tertiary bg-dark px-2.5 py-1.5 text-xs text-white focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={pinChecking}
                      onClick={handleApplyPincode}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      {pinChecking ? '...' : 'Apply'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="hidden lg:block flex-1 max-w-md mx-2" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setSearchOpen(true)
                }}
                placeholder="Search part, bike model, OEM #, or SKU..."
                className="w-full rounded-button border border-dark-tertiary bg-dark-tertiary py-1.5 pl-9 pr-16 text-xs text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-button bg-primary px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-hover transition"
              >
                Search
              </button>

              {searchOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 w-[480px] rounded-card border border-dark-tertiary bg-dark-secondary p-4 shadow-2xl z-50">
                  {query.trim() ? (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                        {searchLoading ? 'Searching...' : `Matching Parts (${suggestions.length})`}
                      </p>
                      {!searchLoading && suggestions.length === 0 ? (
                        <p className="py-3 text-sm text-text-secondary">
                          No parts found for &ldquo;{query}&rdquo;. Try searching by brand or SKU.
                        </p>
                      ) : (
                        <div className="divide-y divide-dark-tertiary">
                          {suggestions.map((p) => (
                            <Link
                              key={p.id}
                              href={`/products/${p.id}`}
                              onClick={() => {
                                addRecentSearch(p.name)
                                setSearchOpen(false)
                              }}
                              className="flex items-center justify-between py-2 hover:text-primary transition"
                            >
                              <div>
                                <p className="text-sm font-medium text-white">{p.name}</p>
                                <p className="text-xs text-text-secondary">
                                  {p.brandName} · SKU: {p.sku}
                                </p>
                              </div>
                              <span className="text-sm font-bold text-primary">₹{p.price}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                          <Clock className="h-3.5 w-3.5" /> Recent Searches
                        </p>
                        {recentSearches.length === 0 ? (
                          <p className="text-xs text-text-secondary">Your recent searches will appear here.</p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {recentSearches.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => {
                                  setQuery(item)
                                  setSearchOpen(false)
                                  router.push(`/search?q=${encodeURIComponent(item)}`)
                                }}
                                className="rounded-button bg-dark-tertiary px-2.5 py-1 text-xs text-white hover:bg-primary transition"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                          <LayoutGrid className="h-3.5 w-3.5 text-primary" /> Top Categories
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {categories.slice(0, 6).map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/categories/${cat.slug}`}
                              onClick={() => setSearchOpen(false)}
                              className="rounded-button border border-dark-tertiary px-2.5 py-1 text-xs text-text-secondary hover:border-primary hover:text-white transition"
                            >
                              {cat.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href={user ? '/account' : '/login'}
              className="flex items-center gap-1.5 rounded-button px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-dark-secondary hover:text-white transition"
            >
              <User className="h-4 w-4" />
              <span className="hidden md:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative rounded-button p-2 text-text-secondary hover:bg-dark-secondary hover:text-white transition"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Shopping cart"
              className="relative flex items-center gap-1.5 rounded-button bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white transition"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-dark-tertiary bg-dark py-1.5 lg:hidden">
        <div className="container-main">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search part, bike model, OEM #, or SKU..."
              className="w-full rounded-button border border-dark-tertiary bg-dark-tertiary py-1.5 pl-9 pr-16 text-xs text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded-button bg-primary px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-primary-hover transition"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <nav className="hidden lg:block bg-dark-secondary border-b border-dark-tertiary">
        <div className="container-main flex h-11 items-center justify-between">
          <div className="flex items-center gap-1">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link
                href="/categories"
                className="flex items-center gap-1.5 rounded-button bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition"
              >
                <Wrench className="h-3.5 w-3.5" />
                All Categories
                <ChevronDown className="h-3.5 w-3.5" />
              </Link>

              {megaOpen && (
                <div className="absolute left-0 top-full w-[720px] rounded-b-card border border-dark-tertiary bg-dark-secondary p-5 shadow-2xl z-50">
                  <div className="grid grid-cols-4 gap-3">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/categories/${cat.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="rounded-button p-2 text-xs text-text-secondary hover:bg-dark-tertiary hover:text-white transition"
                      >
                        <p className="font-semibold text-white">{cat.name}</p>
                        <p className="text-[11px] text-text-secondary">{cat.productCount} parts</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-button px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-dark-tertiary hover:text-white transition"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex bg-dark/70 backdrop-blur-sm lg:hidden">
          <div className="flex h-full w-72 flex-col bg-dark text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-dark-tertiary px-4 py-4">
              <span className="font-heading text-lg font-bold">
                MOTO<span className="text-primary">PARTS</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-button p-1 text-text-secondary hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <Link
                href="/categories"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-button bg-primary/15 px-3 py-2.5 text-sm font-semibold text-primary"
              >
                All Categories
              </Link>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-button px-3 py-2.5 text-sm text-text-secondary hover:bg-dark-secondary hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <hr className="my-3 border-dark-tertiary" />
              <Link
                href="/garage"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-button px-3 py-2.5 text-sm text-white hover:bg-dark-secondary"
              >
                My Garage
              </Link>
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-button px-3 py-2.5 text-sm text-white hover:bg-dark-secondary"
              >
                My Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
