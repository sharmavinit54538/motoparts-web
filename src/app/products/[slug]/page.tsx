'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ShoppingCart,
  Heart,
  Zap,
  Truck,
  ShieldCheck,
  Maximize2,
  X,
  CheckCircle2,
} from 'lucide-react'
import { toast } from 'sonner'
import { PRODUCTS } from '@/data/products'
import { MOCK_REVIEWS } from '@/data/admin'
import { useCartStore } from '@/store/useCartStore'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useGarageStore } from '@/store/useGarageStore'
import { useSearchStore } from '@/store/useSearchStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { RatingDisplay } from '@/components/ui/RatingDisplay'
import { CompatibilityIndicator } from '@/components/ui/CompatibilityIndicator'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { ProductCard } from '@/components/product/ProductCard'

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const router = useRouter()
  const product = PRODUCTS.find((p) => p.id === params.slug) || PRODUCTS[0]

  const addItem = useCartStore((s) => s.addItem)
  const { toggleWishlist, isWishlisted } = useWishlistStore()
  const primaryBike = useGarageStore((s) => s.getPrimaryBike())
  const addRecentlyViewed = useSearchStore((s) => s.addRecentlyViewed)

  const [selectedImage, setSelectedImage] = useState(0)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [qty, setQty] = useState(1)
  const [pincode, setPincode] = useState('560038')
  const [pinStatus, setPinStatus] = useState<string | null>('Express delivery available by Tomorrow, 8 PM')
  const [activeTab, setActiveTab] = useState<'specs' | 'fitment' | 'reviews' | 'warranty'>('specs')

  useEffect(() => {
    addRecentlyViewed(product.id)
  }, [product.id, addRecentlyViewed])

  const wishlisted = isWishlisted(product.id)
  const related = PRODUCTS.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4)
  const reviews = MOCK_REVIEWS.filter((r) => r.productId === product.id)

  const compatibilityStatus = (() => {
    if (!primaryBike) return 'unverified' as const
    const match = product.compatibleBikes.find(
      (b) => b.brandId === primaryBike.brandId && b.modelId === primaryBike.modelId
    )
    return match ? match.compatibility : ('unverified' as const)
  })()

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault()
    if (pincode.length !== 6) {
      setPinStatus('Please enter a valid 6-digit Indian PIN code.')
      return
    }
    setPinStatus(`Delivery available to ${pincode} within 2–3 business days. Cash on Delivery eligible.`)
  }

  const handleBuyNow = () => {
    addItem(product, qty)
    router.push('/checkout')
  }

  return (
    <StorefrontShell>
      <div className="container-main py-6 md:py-10 pb-24 lg:pb-10">
        <Breadcrumb
          items={[
            { label: product.categoryName, href: `/categories/${product.categoryId}` },
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-square w-full overflow-hidden rounded-card border border-border bg-light-white">
              <Image
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                fill
                priority
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="Fullscreen gallery"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-dark/70 text-white hover:bg-primary transition"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative h-20 w-20 overflow-hidden rounded-button border-2 transition ${
                    selectedImage === idx ? 'border-primary' : 'border-border'
                  }`}
                >
                  <Image src={img} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={product.isOEM ? 'badge bg-dark text-white' : 'badge-primary'}>
                  {product.isOEM ? 'OEM Genuine' : 'Aftermarket Performance'}
                </span>
                <span className="text-xs text-text-secondary">SKU: {product.sku}</span>
                {product.oemPartNumber && (
                  <span className="text-xs text-text-secondary">OEM #: {product.oemPartNumber}</span>
                )}
              </div>
              <h1 className="mt-2 font-heading text-2xl font-bold text-text-primary md:text-3xl">
                {product.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-text-secondary">
                Manufacturer: <span className="text-text-primary">{product.brandName}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} size="md" />
                <span className={`text-xs font-semibold ${product.stock > 0 ? 'text-success' : 'text-error'}`}>
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                </span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-light-white p-4">
              <PriceDisplay
                price={product.price}
                originalPrice={product.originalPrice}
                discount={product.discount}
                size="lg"
              />
              <p className="mt-1 text-xs text-text-secondary">Inclusive of all taxes (18% GST)</p>
            </div>

            {/* Bike Compatibility */}
            <div className="rounded-card border border-border bg-light-white p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Bike Compatibility Check
              </p>
              <CompatibilityIndicator
                status={compatibilityStatus}
                bikeName={primaryBike ? `${primaryBike.brandName} ${primaryBike.modelName} (${primaryBike.year})` : undefined}
              />
            </div>

            {/* Quantity & Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <QuantitySelector value={qty} max={Math.max(1, product.stock)} onChange={setQty} />
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addItem(product, qty)
                  toast.success(`Added ${qty} × ${product.name} to cart`)
                }}
                className="btn-primary flex-1 py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="btn-secondary py-3 px-5"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id)
                  toast(added ? 'Saved to wishlist' : 'Removed from wishlist')
                }}
                aria-label="Wishlist"
                className="btn-outline p-3"
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
              </button>
            </div>

            {/* PIN Code Checker */}
            <div className="rounded-card border border-border bg-light-white p-4">
              <form onSubmit={handlePinCheck} className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-primary" />
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter delivery PIN code"
                  className="w-40 rounded-button border border-border px-3 py-1.5 text-xs focus:border-primary focus:outline-none"
                />
                <button type="submit" className="text-xs font-semibold text-primary hover:underline">
                  Check
                </button>
              </form>
              {pinStatus && <p className="mt-2 text-xs text-success flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> {pinStatus}</p>}
            </div>

            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>
                {product.warrantyMonths > 0
                  ? `${product.warrantyMonths}-Month Manufacturer Warranty`
                  : 'Standard Quality Guarantee'} · 10-Day Easy Returns
              </span>
            </div>
          </div>
        </div>

        {/* Details Tabs */}
        <div className="mt-12 rounded-card border border-border bg-light-white p-5 md:p-6">
          <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-3">
            {[
              { id: 'specs', label: 'Description & Specs' },
              { id: 'fitment', label: 'Compatible Motorcycles' },
              { id: 'reviews', label: `Reviews (${reviews.length || product.reviewCount})` },
              { id: 'warranty', label: 'Installation & Warranty' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`rounded-button px-4 py-2 text-xs font-semibold transition ${
                  activeTab === t.id ? 'bg-primary text-white' : 'text-text-secondary hover:bg-light'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-heading text-lg font-bold text-text-primary">Product Overview</h3>
                <p className="mt-2 text-sm text-text-secondary leading-relaxed">{product.description}</p>
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-text-primary">Technical Specifications</h3>
                <dl className="mt-2 divide-y divide-border text-sm">
                  {Object.entries(product.specifications).map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2">
                      <dt className="text-text-secondary">{k}</dt>
                      <dd className="font-medium text-text-primary">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'fitment' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-text-secondary">
                    <th className="py-2 pr-4">Brand</th>
                    <th className="py-2 pr-4">Model</th>
                    <th className="py-2 pr-4">Year</th>
                    <th className="py-2 pr-4">Variant</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {product.compatibleBikes.map((b, i) => (
                    <tr key={i}>
                      <td className="py-2.5 pr-4 font-medium">{b.brandName}</td>
                      <td className="py-2.5 pr-4">{b.modelName}</td>
                      <td className="py-2.5 pr-4">{b.year}</td>
                      <td className="py-2.5 pr-4">{b.variant}</td>
                      <td className="py-2.5">
                        <CompatibilityIndicator status={b.compatibility} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {(reviews.length > 0 ? reviews : MOCK_REVIEWS.slice(0, 2)).map((r) => (
                <div key={r.id} className="rounded-button border border-border p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-text-primary">{r.userName}</p>
                    <RatingDisplay rating={r.rating} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-text-primary">{r.title}</p>
                  <p className="mt-1 text-xs text-text-secondary">{r.comment}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'warranty' && (
            <div className="space-y-2 text-sm text-text-secondary">
              <p>• Professional installation by a certified motorcycle technician is recommended.</p>
              <p>• Covered under {product.warrantyMonths || 6}-month manufacturer defect warranty.</p>
              <p>• 10-day return window for unused items in original OEM/brand packaging.</p>
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-5 font-heading text-2xl font-bold uppercase text-text-primary">
              Related Spare Parts
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Gallery Modal */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/95 p-4">
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-dark-secondary p-2 text-white hover:bg-primary"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="relative h-[80vh] w-full max-w-4xl">
            <Image
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Sticky Mobile Add to Cart */}
      <div className="fixed bottom-16 left-0 right-0 z-30 flex items-center justify-between border-t border-border bg-light-white px-4 py-2.5 shadow-lg lg:hidden">
        <div>
          <p className="text-xs text-text-secondary">Price</p>
          <p className="text-base font-bold text-text-primary">₹{product.price.toLocaleString('en-IN')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            addItem(product, qty)
            toast.success('Added to cart')
          }}
          className="btn-primary px-6 py-2.5 text-sm"
        >
          <ShoppingCart className="h-4 w-4" />
          Add to Cart
        </button>
      </div>
    </StorefrontShell>
  )
}
