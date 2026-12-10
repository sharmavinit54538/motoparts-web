'use client'

import { useState, useMemo } from 'react'
import { SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react'
import { Product } from '@/types'
import { PRODUCTS } from '@/data/products'
import { CATEGORIES } from '@/data/categories'
import { PART_BRANDS } from '@/data/brands'
import { BIKE_BRANDS } from '@/data/bikes'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductCard } from '@/components/product/ProductCard'
import { QuickViewModal } from '@/components/product/QuickViewModal'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'

interface ProductCatalogClientProps {
  title?: string
  initialCategory?: string
  initialBrand?: string
  initialBikeBrand?: string
  initialSearch?: string
}

const ITEMS_PER_PAGE = 12

export function ProductCatalogClient({
  title = 'All Motorcycle Spare Parts',
  initialCategory = '',
  initialBrand = '',
  initialBikeBrand = '',
  initialSearch = '',
}: ProductCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedBrand, setSelectedBrand] = useState(initialBrand)
  const [selectedBikeBrand, setSelectedBikeBrand] = useState(initialBikeBrand)
  const [oemFilter, setOemFilter] = useState<'all' | 'oem' | 'aftermarket'>('all')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(55000)
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('featured')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)

  const filtered = useMemo(() => {
    let list = [...PRODUCTS]
    if (initialSearch) {
      const q = initialSearch.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.oemPartNumber && p.oemPartNumber.toLowerCase().includes(q)) ||
          p.compatibleBikes.some((b) =>
            `${b.brandName} ${b.modelName}`.toLowerCase().includes(q)
          )
      )
    }
    if (selectedCategory) list = list.filter((p) => p.categoryId === selectedCategory)
    if (selectedBrand) list = list.filter((p) => p.brandId === selectedBrand)
    if (selectedBikeBrand) {
      list = list.filter((p) => p.compatibleBikes.some((b) => b.brandId === selectedBikeBrand))
    }
    if (oemFilter === 'oem') list = list.filter((p) => p.isOEM)
    if (oemFilter === 'aftermarket') list = list.filter((p) => !p.isOEM)
    if (inStockOnly) list = list.filter((p) => p.stock > 0)
    list = list.filter((p) => p.price <= maxPrice)

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating)
    else if (sortBy === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew))

    return list
  }, [initialSearch, selectedCategory, selectedBrand, selectedBikeBrand, oemFilter, inStockOnly, maxPrice, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const clearAll = () => {
    setSelectedCategory('')
    setSelectedBrand('')
    setSelectedBikeBrand('')
    setOemFilter('all')
    setInStockOnly(false)
    setMaxPrice(55000)
    setPage(1)
  }

  const filterSidebar = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg font-bold uppercase text-text-primary">Filters</h3>
        <button type="button" onClick={clearAll} className="text-xs font-semibold text-primary hover:underline">
          Clear All
        </button>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Motorcycle Brand
        </label>
        <select
          value={selectedBikeBrand}
          onChange={(e) => { setSelectedBikeBrand(e.target.value); setPage(1) }}
          className="input py-2 text-sm"
        >
          <option value="">All Motorcycles</option>
          {BIKE_BRANDS.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setPage(1) }}
          className="input py-2 text-sm"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Part Manufacturer
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => { setSelectedBrand(e.target.value); setPage(1) }}
          className="input py-2 text-sm"
        >
          <option value="">All Brands</option>
          {PART_BRANDS.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Part Type
        </label>
        <div className="flex gap-2">
          {(['all', 'oem', 'aftermarket'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setOemFilter(t); setPage(1) }}
              className={`flex-1 rounded-button border py-1.5 text-xs font-medium capitalize transition ${
                oemFilter === t
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-light-white text-text-secondary hover:text-text-primary'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-text-secondary">Max Price</span>
          <span className="font-bold text-text-primary">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={500}
          max={55000}
          step={500}
          value={maxPrice}
          onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1) }}
          className="w-full accent-primary"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => { setInStockOnly(e.target.checked); setPage(1) }}
          className="h-4 w-4 rounded accent-primary"
        />
        In Stock Only
      </label>
    </div>
  )

  return (
    <div className="container-main py-6 md:py-10">
      <Breadcrumb items={[{ label: title }]} />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-text-secondary">
            Showing {filtered.length} {filtered.length === 1 ? 'part' : 'parts'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-outline px-3 py-2 text-xs lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-button border border-border bg-light-white px-3 py-2 text-xs font-medium text-text-primary focus:border-primary focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <div className="hidden sm:flex rounded-button border border-border bg-light-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`rounded p-1.5 ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-text-secondary'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded p-1.5 ${viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-card border border-border bg-light-white p-5">
            {filterSidebar}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {paginated.length === 0 ? (
            <EmptyState
              title="No matching spare parts found"
              description="Try clearing some filters or searching with a different keyword or SKU."
              actionLabel="Reset Filters"
              onAction={clearAll}
            />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 md:gap-4">
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} layout="list" />
              ))}
            </div>
          )}

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex bg-dark/60 backdrop-blur-sm lg:hidden">
          <div className="h-full w-80 max-w-full overflow-y-auto bg-light-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <span className="font-heading text-lg font-bold">Filter Parts</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  )
}
