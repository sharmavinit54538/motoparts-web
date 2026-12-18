'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter, notFound } from 'next/navigation'
import {
  ShoppingCart,
  Heart,
  Zap,
  Truck,
  ShieldCheck,
  Maximize2,
  X,
  CheckCircle2,
  Tag,
  Wrench,
  Package,
  Scale,
  Bot,
  AlertTriangle,
} from 'lucide-react'
import { toast } from 'sonner'
import { PRODUCTS } from '@/data/products'
import { BIKE_BRANDS } from '@/data/bikes'
import { MOCK_REVIEWS } from '@/data/admin'
import { getProductDetailProfile } from '@/lib/productDetails'
import { formatCurrency } from '@/lib/utils'
import { useCartStore } from '@/store/useCartStore'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useGarageStore, getPrimaryBikeFromList } from '@/store/useGarageStore'
import { useSearchStore } from '@/store/useSearchStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { RatingDisplay } from '@/components/ui/RatingDisplay'
import { CompatibilityIndicator } from '@/components/ui/CompatibilityIndicator'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { ProductCard } from '@/components/product/ProductCard'

const SECTION_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'compatibility', label: 'Compatibility' },
  { id: 'specs', label: 'Specifications' },
  { id: 'installation', label: 'Installation' },
  { id: 'package', label: 'Package Contents' },
  { id: 'warranty', label: 'Warranty & Returns' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faqs', label: 'FAQs' },
]

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const router = useRouter()
  const matchedProduct = PRODUCTS.find((p) => p.id === params.slug)
  if (!matchedProduct) {
    notFound()
  }
  const product = matchedProduct
  const profile = getProductDetailProfile(product)

  const addItem = useCartStore((s) => s.addItem)
  const productIds = useWishlistStore((s) => s.productIds)
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist)
  const bikes = useGarageStore((s) => s.bikes)
  const primaryBike = getPrimaryBikeFromList(bikes)
  const addRecentlyViewed = useSearchStore((s) => s.addRecentlyViewed)

  const [selectedImage, setSelectedImage] = useState(0)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [qty, setQty] = useState(1)
  const [pincode, setPincode] = useState('560038')
  const [pinStatus, setPinStatus] = useState<string | null>('Delivery by Tomorrow, 8 PM · Free')

  // Interactive Vehicle Compatibility Checker state
  const [checkBrandId, setCheckBrandId] = useState(primaryBike?.brandId || '')
  const [checkModelId, setCheckModelId] = useState(primaryBike?.modelId || '')
  const checkerDirtyRef = useRef(false)

  // Comparison & Assistant state
  const [compareIds, setCompareIds] = useState<string[]>([product.id])
  const [assistantQ, setAssistantQ] = useState('')
  const [assistantA, setAssistantA] = useState<string | null>(null)

  useEffect(() => {
    addRecentlyViewed(product.id)
  }, [product.id, addRecentlyViewed])

  useEffect(() => {
    if (!checkerDirtyRef.current && primaryBike) {
      setCheckBrandId(primaryBike.brandId)
      setCheckModelId(primaryBike.modelId)
    }
  }, [primaryBike])

  const wishlisted = productIds.includes(product.id)
  const related = PRODUCTS.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4)
  const reviews = MOCK_REVIEWS.filter((r) => r.productId === product.id)

  const selectedBrand = BIKE_BRANDS.find((b) => b.id === checkBrandId)
  const compatibilityStatus = (() => {
    if (!checkBrandId || !checkModelId) return 'unverified' as const
    const match = product.compatibleBikes.find(
      (b) => b.brandId === checkBrandId && b.modelId === checkModelId
    )
    if (match) return match.compatibility
    const brandMatch = product.compatibleBikes.some((b) => b.brandId === checkBrandId)
    return brandMatch ? ('unverified' as const) : ('incompatible' as const)
  })()

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPinStatus('Please enter a valid 6-digit Indian PIN code.')
      return
    }
    setPinStatus(`Delivery available to ${pincode.trim()} within 2–3 days · Cash on Delivery eligible`)
  }

  const handleBuyNow = () => {
    addItem(product, qty)
    router.push('/checkout')
  }

  const handleAssistantAsk = (q: string) => {
    const lower = q.toLowerCase()
    setAssistantQ(q)
    if (lower.includes('oem') || lower.includes('original')) {
      setAssistantA(
        product.isOEM
          ? `Yes, this is a Genuine OEM part from ${product.brandName}${product.oemPartNumber ? ` (OEM #: ${product.oemPartNumber})` : ''}.`
          : `This is an Aftermarket Performance part manufactured by ${product.brandName}.`
      )
    } else if (lower.includes('box') || lower.includes('include') || lower.includes('package')) {
      setAssistantA(`Package includes: ${profile.packageContents.included.join(', ')}.`)
    } else if (lower.includes('fit') || lower.includes('bike')) {
      const bikes = product.compatibleBikes.map((b) => `${b.brandName} ${b.modelName} (${b.year})`).join(', ')
      setAssistantA(`Verified fitment for: ${bikes}. Use the Compatibility Checker above to verify your specific model.`)
    } else if (lower.includes('warranty') || lower.includes('return')) {
      setAssistantA(`Warranty: ${profile.warrantyPolicy.duration}. Return policy: ${profile.warrantyPolicy.returnWindow}`)
    } else {
      setAssistantA('Based on verified catalog data: check the Specifications, Compatibility, and Package Contents sections below for exact details.')
    }
  }

  const compareProducts = PRODUCTS.filter((p) => compareIds.includes(p.id)).slice(0, 4)

  return (
    <StorefrontShell>
      <div className="container-main py-6 md:py-8 pb-24 lg:pb-12">
        <Breadcrumb
          items={[
            { label: product.categoryName, href: `/categories/${product.categoryId}` },
            { label: product.brandName, href: `/brands/${product.brandId}` },
            { label: product.name },
          ]}
        />

        {/* ABOVE THE FOLD: 3-Column Enterprise Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Gallery (4 cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-3">
              <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                <div className="flex gap-2 sm:flex-col">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-button border-2 bg-light-white transition ${
                        selectedImage === idx ? 'border-primary' : 'border-border'
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
                <div className="relative aspect-square flex-1 overflow-hidden rounded-card border border-border bg-light-white">
                  <Image
                    src={product.images[selectedImage] || product.images[0]}
                    alt={product.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    priority
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFullscreenOpen(true)}
                    aria-label="Fullscreen gallery"
                    className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-dark/70 text-white hover:bg-primary transition"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Centre: Product Info & Compatibility Checker (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                <span className={product.isOEM ? 'badge bg-dark text-white' : 'badge-primary'}>
                  {product.isOEM ? 'Genuine OEM' : 'Aftermarket Performance'}
                </span>
                <span>SKU: {product.sku}</span>
                {product.oemPartNumber && <span>OEM #: {product.oemPartNumber}</span>}
              </div>
              <h1 className="mt-2 font-heading text-2xl font-bold text-text-primary md:text-3xl">
                {product.name}
              </h1>
              <p className="mt-1 text-xs font-medium text-text-secondary">
                Brand: <strong className="text-text-primary">{product.brandName}</strong>
              </p>
              <div className="mt-2 flex items-center gap-3">
                <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} size="md" />
              </div>
            </div>

            {/* Interactive Bike Compatibility Checker */}
            <div className="rounded-card border border-border bg-light-white p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-text-primary">
                Check Compatibility With Your Bike
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  aria-label="Bike brand"
                  value={checkBrandId}
                  onChange={(e) => {
                    checkerDirtyRef.current = true
                    setCheckBrandId(e.target.value)
                    setCheckModelId('')
                  }}
                  className="input py-2 text-xs"
                >
                  <option value="">Select Brand</option>
                  {BIKE_BRANDS.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                <select
                  aria-label="Bike model"
                  value={checkModelId}
                  disabled={!selectedBrand}
                  onChange={(e) => {
                    checkerDirtyRef.current = true
                    setCheckModelId(e.target.value)
                  }}
                  className="input py-2 text-xs disabled:opacity-50"
                >
                  <option value="">Select Model</option>
                  {selectedBrand?.models.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <CompatibilityIndicator
                status={compatibilityStatus}
                bikeName={
                  checkModelId && selectedBrand
                    ? `${selectedBrand.name} ${selectedBrand.models.find((m) => m.id === checkModelId)?.name || ''}`
                    : undefined
                }
              />
            </div>

            {/* Key Specifications Summary */}
            <div className="rounded-card border border-border bg-light-white p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-text-primary">
                Key Specifications
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {Object.entries(product.specifications).map(([k, v]) => (
                  <div key={k} className="border-b border-border/60 pb-1">
                    <dt className="text-text-secondary">{k}</dt>
                    <dd className="font-semibold text-text-primary">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right: Buy Box (3 cols) */}
          <div className="lg:col-span-3">
            <div className="sticky top-28 rounded-card border border-border bg-light-white p-4 shadow-card space-y-4">
              <div>
                <PriceDisplay
                  price={product.price}
                  originalPrice={product.originalPrice}
                  discount={product.discount}
                  size="lg"
                />
                <p className="mt-1 text-[11px] text-text-secondary">
                  Inclusive of 18% GST · Save {formatCurrency(product.originalPrice - product.price)}
                </p>
              </div>

              <p className={`text-xs font-semibold ${product.stock > 0 ? 'text-success' : 'text-error'}`}>
                {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Out of Stock'}
              </p>

              {/* Delivery PIN Checker */}
              <form onSubmit={handlePinCheck} className="space-y-1.5 border-y border-border py-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-primary" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="PIN code"
                    className="w-24 border-b border-primary bg-transparent text-xs font-semibold focus:outline-none"
                  />
                  <button type="submit" className="text-xs font-bold text-primary hover:underline">
                    Check
                  </button>
                </div>
                {pinStatus && (
                  <p className="text-[11px] text-success flex items-start gap-1">
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" /> {pinStatus}
                  </p>
                )}
              </form>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-text-secondary">Quantity</p>
                <QuantitySelector value={qty} max={Math.max(1, product.stock)} onChange={setQty} size="sm" />
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addItem(product, qty)
                    toast.success(`Added ${qty} × ${product.name} to cart`)
                  }}
                  className="btn bg-amber-500 text-white hover:bg-amber-600 w-full py-2.5 text-xs font-bold uppercase"
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="btn-primary w-full py-2.5 text-xs font-bold uppercase"
                >
                  <Zap className="h-4 w-4" /> Buy Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(product.id)
                    toast(added ? 'Saved to wishlist' : 'Removed from wishlist')
                  }}
                  className="btn-outline w-full py-2 text-xs"
                >
                  <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
                  {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                </button>
              </div>

              <div className="space-y-1.5 border-t border-border pt-3 text-[11px] text-text-secondary">
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                  {profile.warrantyPolicy.duration}
                </p>
                <p className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-primary shrink-0" />
                  {profile.warrantyPolicy.returnWindow}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STICKY SECTION NAVIGATION */}
        <div className="sticky top-[56px] z-20 mt-10 -mx-4 border-y border-border bg-light-white/95 px-4 py-2.5 backdrop-blur-sm md:mx-0 md:rounded-card">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {SECTION_TABS.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="shrink-0 rounded-button px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-primary/10 hover:text-primary transition"
              >
                {t.label}
              </a>
            ))}
          </div>
        </div>

        {/* BELOW THE FOLD SECTIONS */}
        <div className="mt-8 space-y-8">
          {/* Overview */}
          <section id="overview" className="rounded-card border border-border bg-light-white p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">Overview</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
              <div>
                <p className="font-semibold text-text-primary">What this product is</p>
                <p className="mt-1 text-text-secondary">{profile.overview.whatItIs}</p>
                <p className="mt-3 font-semibold text-text-primary">Function &amp; Importance</p>
                <p className="mt-1 text-text-secondary">{profile.overview.function} {profile.overview.whyImportant}</p>
              </div>
              <div>
                <p className="font-semibold text-text-primary">Common Replacement Symptoms</p>
                <ul className="mt-1 list-disc pl-5 text-text-secondary space-y-1">
                  {profile.overview.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
                <p className="mt-3 text-xs text-text-secondary">
                  <strong>Limitations:</strong> {profile.overview.limitations}
                </p>
              </div>
            </div>
          </section>

          {/* Compatibility */}
          <section id="compatibility" className="rounded-card border border-border bg-light-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold uppercase text-text-primary">
              Verified Compatible Motorcycles
            </h2>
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
                      <td className="py-2.5"><CompatibilityIndicator status={b.compatibility} compact /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Specifications */}
          <section id="specs" className="rounded-card border border-border bg-light-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold uppercase text-text-primary">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-border text-sm">
              {Object.entries(product.specifications).map(([k, v]) => (
                <div key={k} className="grid grid-cols-3 py-2.5">
                  <dt className="text-text-secondary">{k}</dt>
                  <dd className="col-span-2 font-medium text-text-primary">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Installation & Package Contents */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section id="installation" className="rounded-card border border-border bg-light-white p-6 space-y-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold uppercase text-text-primary">
                <Wrench className="h-5 w-5 text-primary" /> Installation Guide
              </h2>
              <p className="text-xs font-semibold text-primary">
                Difficulty: {profile.installation.difficulty} · Est. Time: {profile.installation.estimatedTime}
              </p>
              {profile.installation.mechanicRequired && (
                <div className="flex items-start gap-2 rounded-button bg-amber-500/10 p-3 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Safety-critical component: Professional mechanic installation recommended.</span>
                </div>
              )}
              <p className="text-xs font-semibold text-text-primary">Required Tools:</p>
              <ul className="list-disc pl-5 text-xs text-text-secondary space-y-1">
                {profile.installation.tools.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </section>

            <section id="package" className="rounded-card border border-border bg-light-white p-6 space-y-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold uppercase text-text-primary">
                <Package className="h-5 w-5 text-primary" /> Package Contents
              </h2>
              <p className="text-xs font-semibold text-text-primary">Included in the box:</p>
              <ul className="list-disc pl-5 text-xs text-text-secondary space-y-1">
                {profile.packageContents.included.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
              <p className="text-xs font-semibold text-text-primary pt-2">Sold Separately:</p>
              <ul className="list-disc pl-5 text-xs text-text-secondary space-y-1">
                {profile.packageContents.soldSeparately.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          </div>

          {/* Warranty & Returns */}
          <section id="warranty" className="rounded-card border border-border bg-light-white p-6 space-y-2 text-sm">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">Warranty &amp; Returns</h2>
            <p><strong>Duration:</strong> {profile.warrantyPolicy.duration}</p>
            <p className="text-text-secondary"><strong>Coverage:</strong> {profile.warrantyPolicy.coverage}</p>
            <p className="text-text-secondary"><strong>Exclusions:</strong> {profile.warrantyPolicy.exclusions}</p>
            <p className="text-text-secondary"><strong>Return Policy:</strong> {profile.warrantyPolicy.returnWindow}</p>
          </section>

          {/* Smart Product Assistant */}
          <section className="rounded-card border border-primary/30 bg-primary/5 p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold uppercase text-text-primary">
              <Bot className="h-5 w-5 text-primary" /> Product Assistant (Verified Data Only)
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                'Will this fit my bike?',
                'Is this an OEM part?',
                'What is included in the box?',
                'What is the warranty?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleAssistantAsk(q)}
                  className="rounded-button border border-border bg-light-white px-3 py-1.5 text-xs font-medium hover:border-primary"
                >
                  {q}
                </button>
              ))}
            </div>
            {assistantA && (
              <div className="rounded-button bg-light-white p-3 text-xs text-text-primary border border-border">
                <p className="font-semibold text-primary">Q: {assistantQ}</p>
                <p className="mt-1">{assistantA}</p>
              </div>
            )}
          </section>

          {/* Intelligent Product Comparison */}
          <section className="rounded-card border border-border bg-light-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold uppercase text-text-primary">
                <Scale className="h-5 w-5 text-primary" /> Compare With Alternatives
              </h2>
              <select
                aria-label="Add product to compare"
                value=""
                onChange={(e) => {
                  if (e.target.value && !compareIds.includes(e.target.value) && compareIds.length < 4) {
                    setCompareIds([...compareIds, e.target.value])
                  }
                }}
                className="input w-auto py-1.5 text-xs"
              >
                <option value="">+ Add part to compare (max 4)</option>
                {related.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-text-secondary">
                    <th className="py-2 pr-4">Attribute</th>
                    {compareProducts.map((cp) => (
                      <th key={cp.id} className="py-2 pr-4 font-bold text-text-primary">{cp.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 pr-4 text-text-secondary">Price</td>
                    {compareProducts.map((cp) => <td key={cp.id} className="py-2 pr-4 font-bold">{formatCurrency(cp.price)}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-text-secondary">Brand</td>
                    {compareProducts.map((cp) => <td key={cp.id} className="py-2 pr-4">{cp.brandName}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-text-secondary">Classification</td>
                    {compareProducts.map((cp) => <td key={cp.id} className="py-2 pr-4">{cp.isOEM ? 'Genuine OEM' : 'Aftermarket'}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-text-secondary">Rating</td>
                    {compareProducts.map((cp) => <td key={cp.id} className="py-2 pr-4">{cp.rating} ★</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Reviews */}
          <section id="reviews" className="rounded-card border border-border bg-light-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold uppercase text-text-primary">
              Customer Reviews ({reviews.length || product.reviewCount})
            </h2>
            <div className="space-y-3">
              {(reviews.length > 0 ? reviews : MOCK_REVIEWS.slice(0, 2)).map((r) => (
                <div key={r.id} className="rounded-button border border-border p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-text-primary">{r.userName}</span>
                    <RatingDisplay rating={r.rating} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-text-primary">{r.title}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">{r.comment}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section id="faqs" className="rounded-card border border-border bg-light-white p-6 space-y-3">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-border">
              {profile.faqs.map((f, i) => (
                <div key={i} className="py-3">
                  <p className="text-sm font-semibold text-text-primary">{f.q}</p>
                  <p className="mt-1 text-xs text-text-secondary">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Similar Spare Parts */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-5 font-heading text-2xl font-bold uppercase text-text-primary">
              Similar &amp; Alternative Spare Parts
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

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
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Sticky Mobile Add to Cart */}
      <div className="fixed bottom-16 left-0 right-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-light-white p-2.5 shadow-lg lg:hidden">
        <button
          type="button"
          onClick={() => {
            addItem(product, qty)
            toast.success('Added to cart')
          }}
          className="btn bg-amber-500 text-white py-2.5 text-xs font-bold uppercase"
        >
          Add to Cart
        </button>
        <button type="button" onClick={handleBuyNow} className="btn-primary py-2.5 text-xs font-bold uppercase">
          Buy Now
        </button>
      </div>
    </StorefrontShell>
  )
}
