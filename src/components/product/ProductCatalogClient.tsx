'use client'

import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { SlidersHorizontal, LayoutGrid, List, X } from 'lucide-react'
import { BikeBrand, Brand, Category, Product } from '@/types'
import { matchesCategory } from '@/lib/catalog'
import { mapProduct } from '@/lib/api/mappers'
import { useListProductsQuery } from '@/redux/api'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductCard } from '@/components/product/ProductCard'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal').then((m) => m.QuickViewModal),
  { ssr: false }
)

interface ProductCatalogClientProps {
  products: Product[]
  categories: Category[]
  brands: Brand[]
  bikeBrands: BikeBrand[]
  title?: string
  initialCategory?: string
  initialBrand?: string
  initialBikeBrand?: string
  initialBikeModel?: string
  initialType?: 'all' | 'oem' | 'aftermarket'
  initialSort?: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'
  initialSearch?: string
}

const ITEMS_PER_PAGE = 12

export function ProductCatalogClient({
  products,
  categories,
  brands,
  bikeBrands,
  title = 'All Motorcycle Spare Parts',
  initialCategory = '',
  initialBrand = '',
  initialBikeBrand = '',
  initialBikeModel = '',
  initialType = 'all',
  initialSort = 'featured',
  initialSearch = '',
}: ProductCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedBrand, setSelectedBrand] = useState(initialBrand)
  const [selectedBikeBrand, setSelectedBikeBrand] = useState(initialBikeBrand)
  const [selectedBikeModel, setSelectedBikeModel] = useState(initialBikeModel)
  const [oemFilter, setOemFilter] = useState<'all' | 'oem' | 'aftermarket'>(initialType)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [minRating, setMinRating] = useState(0)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 55000])
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>(initialSort)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)

  const { data: bikeFilteredRes } = useListProductsQuery(
    {
      bike_brand_id: selectedBikeBrand || undefined,
      bike_model_id: selectedBikeModel || undefined,
      limit: 100,
    },
    { skip: !selectedBikeBrand }
  )

  const sourceProducts = useMemo(() => {
    if (selectedBikeBrand && bikeFilteredRes?.items) {
      return bikeFilteredRes.items.map(mapProduct)
    }
    return products
  }, [products, selectedBikeBrand, bikeFilteredRes])

  const filtered = useMemo(() => {
    let list = [...sourceProducts]
    if (initialSearch) {
      const q = initialSearch.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.oemPartNumber && p.oemPartNumber.toLowerCase().includes(q)) ||
          p.compatibleBikes.some((b) => `${b.brandName} ${b.modelName}`.toLowerCase().includes(q))
      )
    }
    if (selectedCategory) {
      list = list.filter((p) => matchesCategory(p, selectedCategory, categories))
    }
    if (selectedBrand) {
      const matchedBrand = brands.find((br) => br.id === selectedBrand || br.slug === selectedBrand)
      const targetBrandId = matchedBrand?.id || selectedBrand
      list = list.filter((p) => p.brandId === targetBrandId)
    }
    if (selectedBikeBrand && !bikeFilteredRes?.items) {
      const matchedBikeBrand = bikeBrands.find(
        (bb) => bb.id === selectedBikeBrand || bb.slug === selectedBikeBrand
      )
      const targetBikeBrandId = matchedBikeBrand?.id || selectedBikeBrand
      list = list.filter(
        (p) =>
          p.isUniversalFit ||
          p.compatibleBikes.some(
            (b) =>
              b.brandId === targetBikeBrandId &&
              (!selectedBikeModel || b.modelId === selectedBikeModel)
          )
      )
    }
    if (oemFilter === 'oem') list = list.filter((p) => p.isOEM)
    if (oemFilter === 'aftermarket') list = list.filter((p) => !p.isOEM)
    if (inStockOnly) list = list.filter((p) => p.stock > 0)
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating)
    list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating)
    else if (sortBy === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew))

    return list
  }, [
    sourceProducts,
    categories,
    brands,
    bikeBrands,
    bikeFilteredRes,
    initialSearch,
    selectedCategory,
    selectedBrand,
    selectedBikeBrand,
    selectedBikeModel,
    oemFilter,
    inStockOnly,
    minRating,
    priceRange,
    sortBy,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const clearAll = () => {
    setSelectedCategory('')
    setSelectedBrand('')
    setSelectedBikeBrand('')
    setSelectedBikeModel('')
    setOemFilter('all')
    setInStockOnly(false)
    setMinRating(0)
    setPriceRange([0, 55000])
    setPage(1)
  }

  const filterSidebar = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <h3 className="font-heading text-base font-bold uppercase text-text-primary">Filters</h3>
        <button type="button" onClick={clearAll} className="font-semibold text-primary hover:underline">
          Clear All
        </button>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Availability</p>
        <label className="flex items-center gap-2 text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked)
              setPage(1)
            }}
            className="h-3.5 w-3.5 rounded accent-primary"
          />
          In Stock Only
        </label>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Customer Review</p>
        <div className="space-y-1.5">
          {[4, 3].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setMinRating(minRating === r ? 0 : r)
                setPage(1)
              }}
              className={`flex items-center gap-1.5 w-full text-left py-0.5 transition ${
                minRating === r ? 'font-bold text-primary' : 'text-text-primary hover:text-primary'
              }`}
            >
              <span className="text-amber-500">
                {'★'.repeat(r)}
                {'☆'.repeat(5 - r)}
              </span>
              <span>&amp; Up</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Price</p>
        <div className="space-y-1">
          {[
            { label: 'All Prices', range: [0, 55000] as [number, number] },
            { label: 'Under ₹1,000', range: [0, 1000] as [number, number] },
            { label: '₹1,000 – ₹3,000', range: [1000, 3000] as [number, number] },
            { label: '₹3,000 – ₹10,000', range: [3000, 10000] as [number, number] },
            { label: 'Over ₹10,000', range: [10000, 55000] as [number, number] },
          ].map((item) => {
            const active = priceRange[0] === item.range[0] && priceRange[1] === item.range[1]
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setPriceRange(item.range)
                  setPage(1)
                }}
                className={`block w-full text-left py-0.5 transition ${
                  active ? 'font-bold text-primary' : 'text-text-primary hover:text-primary'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Part Type</p>
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All Parts' },
            { id: 'oem', label: 'Genuine OEM' },
            { id: 'aftermarket', label: 'Aftermarket Performance' },
          ].map((t) => (
            <label key={t.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="partType"
                checked={oemFilter === t.id}
                onChange={() => {
                  setOemFilter(t.id as typeof oemFilter)
                  setPage(1)
                }}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Motorcycle Brand</p>
        <select
          value={selectedBikeBrand}
          onChange={(e) => {
            setSelectedBikeBrand(e.target.value)
            setSelectedBikeModel('')
            setPage(1)
          }}
          className="input py-1.5 text-xs"
        >
          <option value="">All Motorcycles</option>
          {bikeBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div className="border-b border-border pb-4">
        <p className="mb-2 font-bold text-text-primary">Category</p>
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value)
            setPage(1)
          }}
          className="input py-1.5 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 font-bold text-text-primary">Brand</p>
        <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
          {brands.map((b) => (
            <label key={b.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedBrand === b.id}
                onChange={() => {
                  setSelectedBrand(selectedBrand === b.id ? '' : b.id)
                  setPage(1)
                }}
                className="h-3.5 w-3.5 rounded accent-primary"
              />
              <span>{b.name}</span>
            </label>
          ))}
        </div>
      </div>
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
          <div className="sticky top-28 rounded-card border border-border bg-light-white p-5">{filterSidebar}</div>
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
