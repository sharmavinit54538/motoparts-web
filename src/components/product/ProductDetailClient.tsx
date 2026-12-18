'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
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
  Tag,
  Wrench,
  Package,
  Scale,
  Bot,
  AlertTriangle,
} from 'lucide-react'
import { toast } from 'sonner'
import { BikeBrand, Product, ProductReview } from '@/types'
import { getProductDetailProfile } from '@/lib/productDetails'
import { getErrorMessage } from '@/lib/api/config'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { addToCartThunk } from '@/redux/slices/cartSlice'
import { toggleWishlistThunk } from '@/redux/slices/wishlistSlice'
import { checkCompatibilityThunk, getPrimaryBikeFromList } from '@/redux/slices/garageSlice'
import {
  addRecentlyViewed,
  fetchProductReviewsThunk,
  markReviewHelpfulThunk,
  setDeliveryLocation,
  submitProductReviewThunk,
} from '@/redux/slices/catalogSlice'
import { validateServiceabilityThunk } from '@/redux/slices/authSlice'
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

interface ProductDetailClientProps {
  product: Product
  related: Product[]
  bikeBrands: BikeBrand[]
  initialReviews: ProductReview[]
}

export function ProductDetailClient({
  product,
  related,
  bikeBrands,
  initialReviews,
}: ProductDetailClientProps) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const profile = getProductDetailProfile(product)

  const productIds = useAppSelector((s) => s.wishlist.productIds)
  const bikes = useAppSelector((s) => s.garage.bikes)
  const primaryBike = getPrimaryBikeFromList(bikes)
  const deliveryPincode = useAppSelector((s) => s.catalog.deliveryPincode)
  const user = useAppSelector((s) => s.auth.user)
  const serverCompat = useAppSelector((s) => s.garage.lastCompatibilityCheck)

  const [selectedImage, setSelectedImage] = useState(0)
  const [fullscreenOpen, setFullscreenOpen] = useState(false)
  const [qty, setQty] = useState(1)
  const [pincode, setPincode] = useState(deliveryPincode || '')
  const [pinStatus, setPinStatus] = useState<string | null>(null)
  const [pinChecking, setPinChecking] = useState(false)

  const [checkBrandId, setCheckBrandId] = useState(primaryBike?.brandId || '')
  const [checkModelId, setCheckModelId] = useState(primaryBike?.modelId || '')
  const checkerDirtyRef = useRef(false)

  const [compareIds, setCompareIds] = useState<string[]>([product.id])
  const [assistantQ, setAssistantQ] = useState('')
  const [assistantA, setAssistantA] = useState<string | null>(null)

  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews)
  const [revRating, setRevRating] = useState(5)
  const [revTitle, setRevTitle] = useState('')
  const [revComment, setRevComment] = useState('')
  const [revSubmitting, setRevSubmitting] = useState(false)

  useEffect(() => {
    dispatch(addRecentlyViewed(product.id))
  }, [dispatch, product.id])

  useEffect(() => {
    if (!checkerDirtyRef.current && primaryBike) {
      setCheckBrandId(primaryBike.brandId)
      setCheckModelId(primaryBike.modelId)
    }
  }, [primaryBike])

  useEffect(() => {
    if (deliveryPincode && !pincode) {
      setPincode(deliveryPincode)
    }
  }, [deliveryPincode, pincode])

  const selectedBrand = bikeBrands.find((b) => b.id === checkBrandId)
  const selectedModel = selectedBrand?.models.find((m) => m.id === checkModelId)
  const selectedYearNum = selectedModel?.years?.[0]?.year

  useEffect(() => {
    if (checkBrandId && checkModelId && selectedYearNum && !product.isUniversalFit) {
      dispatch(
        checkCompatibilityThunk({
          product_id: product.id,
          bike_brand_id: checkBrandId,
          bike_model_id: checkModelId,
          bike_year: selectedYearNum,
        })
      )
    }
  }, [dispatch, product.id, product.isUniversalFit, checkBrandId, checkModelId, selectedYearNum])

  const wishlisted = productIds.includes(product.id)
  const compatibilityStatus = (() => {
    if (!checkBrandId || !checkModelId) return 'unverified' as const
    if (product.isUniversalFit) return 'confirmed' as const
    const match = product.compatibleBikes.find(
      (b) => b.brandId === checkBrandId && b.modelId === checkModelId
    )
    if (match) return match.compatibility
    if (serverCompat?.status) return serverCompat.status
    const brandMatch = product.compatibleBikes.some((b) => b.brandId === checkBrandId)
    return brandMatch ? ('unverified' as const) : ('incompatible' as const)
  })()

  const handlePinCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = pincode.trim()
    if (!/^\d{6}$/.test(clean)) {
      setPinStatus('Please enter a valid 6-digit Indian PIN code.')
      return
    }
    setPinChecking(true)
    try {
      const data = await dispatch(validateServiceabilityThunk(clean)).unwrap()
      if (!data.serviceable) {
        setPinStatus('Delivery not available to this PIN code.')
      } else {
        const eta = `Delivery to ${data.city || clean} in ${data.delivery_days}-${data.delivery_days_max} days${
          data.cod_available ? ' (COD available)' : ''
        }`
        setPinStatus(eta)
        dispatch(
          setDeliveryLocation({
            city: data.city || `PIN ${clean}`,
            pincode: clean,
          })
        )
      }
    } catch (err) {
      setPinStatus(getErrorMessage(err, 'Unable to check PIN code availability right now.'))
    } finally {
      setPinChecking(false)
    }
  }

  const handleBuyNow = async () => {
    try {
      await dispatch(
        addToCartThunk({ productId: product.id, quantity: qty, openDrawer: false })
      ).unwrap()
      router.push('/checkout')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not add item to cart'))
    }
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
      const bikesList = product.compatibleBikes.map((b) => `${b.brandName} ${b.modelName} (${b.year})`).join(', ')
      setAssistantA(
        bikesList
          ? `Verified fitment for: ${bikesList}. Use the Compatibility Checker above to verify your specific model.`
          : 'Check the Specifications section below for exact fitment dimensions.'
      )
    } else if (lower.includes('warranty') || lower.includes('return')) {
      setAssistantA(`Warranty: ${profile.warrantyPolicy.duration}. Return policy: ${profile.warrantyPolicy.returnWindow}`)
    } else {
      setAssistantA(
        'Based on catalog data: check the Specifications, Compatibility, and Package Contents sections below for exact details.'
      )
    }
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!revTitle.trim() || !revComment.trim()) {
      toast.error('Please enter a review title and comment')
      return
    }
    setRevSubmitting(true)
    try {
      const submitted = await dispatch(
        submitProductReviewThunk({
          productId: product.id,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        })
      ).unwrap()
      try {
        const refreshed = await dispatch(fetchProductReviewsThunk(product.id)).unwrap()
        if (refreshed.length > 0) {
          setReviews(refreshed)
        } else if (submitted?.review) {
          setReviews((prev) => [submitted.review, ...prev])
        }
      } catch {
        if (submitted?.review) setReviews((prev) => [submitted.review, ...prev])
      }
      setRevTitle('')
      setRevComment('')
      setRevRating(5)
      toast.success('Thank you! Your review has been submitted (pending moderation if required).')
      router.refresh()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit review'))
    } finally {
      setRevSubmitting(false)
    }
  }

  const compareProducts = [product, ...related].filter((p) => compareIds.includes(p.id)).slice(0, 4)

  return (
    <>
      <div className="container-main py-6 md:py-8 pb-24 lg:pb-12">
        <Breadcrumb
          items={[
            { label: product.categoryName, href: `/categories/${product.categoryId}` },
            { label: product.brandName, href: `/brands/${product.brandId}` },
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
                <RatingDisplay rating={product.rating} reviewCount={reviews.length || product.reviewCount} size="md" />
              </div>
            </div>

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
                  {bikeBrands.map((b) => (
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

              <form onSubmit={handlePinCheck} className="space-y-1.5 border-y border-border py-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-primary" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter PIN code"
                    className="w-28 border-b border-primary bg-transparent text-xs font-semibold focus:outline-none"
                  />
                  <button type="submit" disabled={pinChecking} className="text-xs font-bold text-primary hover:underline">
                    {pinChecking ? '...' : 'Check'}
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
                  onClick={async () => {
                    try {
                      await dispatch(
                        addToCartThunk({ productId: product.id, quantity: qty, openDrawer: false })
                      ).unwrap()
                      toast.success(`Added ${qty} × ${product.name} to cart`)
                    } catch (err) {
                      toast.error(getErrorMessage(err, 'Could not add to cart'))
                    }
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
                  onClick={async () => {
                    try {
                      const res = await dispatch(toggleWishlistThunk(product.id)).unwrap()
                      toast(res.added ? 'Saved to wishlist' : 'Removed from wishlist')
                    } catch (err) {
                      toast.error(getErrorMessage(err, 'Could not update wishlist'))
                    }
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

        <div className="mt-8 space-y-8">
          <section id="overview" className="rounded-card border border-border bg-light-white p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">Overview</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
              <div>
                <p className="font-semibold text-text-primary">What this product is</p>
                <p className="mt-1 text-text-secondary">{profile.overview.whatItIs}</p>
                <p className="mt-3 font-semibold text-text-primary">Function &amp; Importance</p>
                <p className="mt-1 text-text-secondary">
                  {profile.overview.function} {profile.overview.whyImportant}
                </p>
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

          <section id="warranty" className="rounded-card border border-border bg-light-white p-6 space-y-2 text-sm">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">Warranty &amp; Returns</h2>
            <p><strong>Duration:</strong> {profile.warrantyPolicy.duration}</p>
            <p className="text-text-secondary"><strong>Coverage:</strong> {profile.warrantyPolicy.coverage}</p>
            <p className="text-text-secondary"><strong>Exclusions:</strong> {profile.warrantyPolicy.exclusions}</p>
            <p className="text-text-secondary"><strong>Return Policy:</strong> {profile.warrantyPolicy.returnWindow}</p>
          </section>

          <section className="rounded-card border border-primary/30 bg-primary/5 p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold uppercase text-text-primary">
              <Bot className="h-5 w-5 text-primary" /> Product Assistant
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

          <section id="reviews" className="rounded-card border border-border bg-light-white p-6 space-y-5">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">
              Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <p className="text-sm text-text-secondary">No customer reviews yet. Be the first rider to review this part.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-button border border-border p-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-text-primary">{r.userName}</span>
                        <span className="ml-2 text-xs text-text-secondary">{formatDate(r.createdAt)}</span>
                      </div>
                      <RatingDisplay rating={r.rating} />
                    </div>
                    <p className="mt-1 text-sm font-medium text-text-primary">{r.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">{r.comment}</p>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await dispatch(markReviewHelpfulThunk(r.id)).unwrap()
                          setReviews((prev) =>
                            prev.map((item) =>
                              item.id === r.id
                                ? { ...item, helpful: (item.helpful || 0) + 1 }
                                : item
                            )
                          )
                        } catch {
                          toast.error('Please sign in to vote reviews helpful')
                        }
                      }}
                      className="mt-2 text-[11px] font-medium text-text-secondary hover:text-primary"
                    >
                      Helpful ({r.helpful || 0})
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-border pt-4">
              {user ? (
                <form onSubmit={handleSubmitReview} className="space-y-3 max-w-xl">
                  <h3 className="text-sm font-bold text-text-primary">Write a Review</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <span>Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        className={`rounded px-2 py-1 font-bold ${
                          revRating >= star ? 'bg-primary text-white' : 'bg-light text-text-secondary'
                        }`}
                      >
                        {star} ★
                      </button>
                    ))}
                  </div>
                  <input
                    required
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Review headline"
                    className="input py-2 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share your fitment and riding experience..."
                    className="input py-2 text-xs"
                  />
                  <button type="submit" disabled={revSubmitting} className="btn-primary px-5 py-2 text-xs">
                    {revSubmitting ? 'Publishing...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="text-xs text-text-secondary">
                  <Link href="/login" className="font-semibold text-primary hover:underline">
                    Sign in
                  </Link>{' '}
                  to write a verified rider review.
                </p>
              )}
            </div>
          </section>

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

      <div className="fixed bottom-16 left-0 right-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-light-white p-2.5 shadow-lg lg:hidden">
        <button
          type="button"
          onClick={async () => {
            try {
              await dispatch(
                addToCartThunk({ productId: product.id, quantity: qty, openDrawer: false })
              ).unwrap()
              toast.success('Added to cart')
            } catch (err) {
              toast.error(getErrorMessage(err, 'Out of stock'))
            }
          }}
          className="btn bg-amber-500 text-white py-2.5 text-xs font-bold uppercase"
        >
          Add to Cart
        </button>
        <button type="button" onClick={handleBuyNow} className="btn-primary py-2.5 text-xs font-bold uppercase">
          Buy Now
        </button>
      </div>
    </>
  )
}
