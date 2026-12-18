'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck, Wrench, Zap, Star, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Brand, Category, Product, ProductReview } from '@/types'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { submitContactInquiryThunk } from '@/redux/slices/storefrontSlice'
import { CategoryCard } from '@/components/product/CategoryCard'
import { ProductCard } from '@/components/product/ProductCard'
import { QuickViewModal } from '@/components/product/QuickViewModal'

interface HomeClientProps {
  products: Product[]
  categories: Category[]
  brands: Brand[]
  topReview?: ProductReview | null
}

export function HomeClient({ products, categories, brands, topReview }: HomeClientProps) {
  const dispatch = useAppDispatch()
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const recentlyViewedIds = useAppSelector((s) => s.catalog.recentlyViewedIds)

  const trendingProducts = products.filter((p) => p.isFeatured).slice(0, 4)
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4)
  const oemParts = products.filter((p) => p.isOEM).slice(0, 4)
  const dealsOfDay = products.filter((p) => p.discount >= 12).slice(0, 4)
  const recentlyViewed = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4)

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }
    setSubmitting(true)
    try {
      await dispatch(
        submitContactInquiryThunk({
          name: newsletterEmail.split('@')[0] || 'Rider',
          email: newsletterEmail.trim(),
          subject: 'Newsletter Subscription',
          message: 'Subscribed to Rider Deals & Restock Alerts.',
        })
      ).unwrap()
      toast.success('Subscribed to MOTOPARTS rider alerts!')
      setNewsletterEmail('')
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not subscribe')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="container-main grid grid-cols-1 items-center gap-8 py-10 md:py-14 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
              BUILT FOR EVERY RIDE
            </span>
            <h1 className="font-heading text-4xl font-extrabold uppercase leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              Your Bike. <span className="text-primary">Your Parts.</span>
            </h1>
            <p className="max-w-lg text-base text-text-secondary md:text-lg">
              Find the right parts for your machine. Genuine OEM components, sintered brakes, synthetic oils, and performance upgrades delivered across India.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/shop" className="btn-primary px-6 py-3 text-sm font-semibold">
                Explore Spare Parts
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop-by-bike"
                className="btn border border-dark-tertiary bg-dark-secondary px-6 py-3 text-sm font-semibold text-white hover:border-primary transition"
              >
                Shop by Bike
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-dark-tertiary bg-dark-secondary shadow-2xl">
              <Image
                src="/images/hero-motorcycle.svg"
                alt="Motorcycle spare parts and performance engineering"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                <span className="rounded bg-dark/80 px-2.5 py-1 font-medium backdrop-blur-sm">
                  {products.length} Live Catalog SKUs
                </span>
                <span className="rounded bg-primary px-2.5 py-1 font-semibold">
                  100% Fitment Guarantee
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section bg-light">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Browse {categories.length} specialized motorcycle spare part categories
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8">
            {categories.slice(0, 8).map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-12 bg-light">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
                Trending Spare Parts
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Featured OEM and performance components in stock
              </p>
            </div>
            <Link href="/shop" className="text-sm font-semibold text-primary hover:underline">
              Shop All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {trendingProducts.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dark py-10 text-white">
        <div className="container-main flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              INTERACTIVE GARAGE TOOL
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold uppercase md:text-3xl">
              Explore Parts Visually on Our Bike Diagram
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Click on Engine, Braking, Suspension, or Exhaust zones to discover compatible parts.
            </p>
          </div>
          <Link href="/parts-explorer" className="btn-primary shrink-0 px-6 py-3">
            Launch Parts Explorer <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="section bg-light">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
              Best Sellers
            </h2>
            <Link href="/shop?sort=rating" className="text-sm font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-12 bg-light">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
              Genuine OEM Parts
            </h2>
            <Link href="/shop?type=oem" className="text-sm font-semibold text-primary hover:underline">
              Explore OEM
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {oemParts.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-12 bg-light">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
              Deals of the Day
            </h2>
            <Link href="/offers" className="text-sm font-semibold text-primary hover:underline">
              All Offers
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {dealsOfDay.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-light-white border-y border-border">
        <div className="container-main">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-heading text-2xl font-bold uppercase tracking-tight text-text-primary md:text-3xl">
              Shop by Popular Brands
            </h2>
            <Link href="/brands" className="text-sm font-semibold text-primary hover:underline">
              All Brands
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {brands.slice(0, 6).map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug || brand.id}`}
                className="card flex flex-col items-center justify-center border border-border p-4 text-center hover:border-primary"
              >
                <p className="font-heading text-lg font-bold text-text-primary">{brand.name}</p>
                <p className="mt-0.5 text-xs text-text-secondary">{brand.productCount} Products</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {recentlyViewed.length > 0 && (
        <section className="section bg-light">
          <div className="container-main">
            <h2 className="mb-6 font-heading text-2xl font-bold uppercase tracking-tight text-text-primary">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {recentlyViewed.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 bg-light-white border-t border-border">
        <div className="container-main grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-bold uppercase text-text-primary">
              Why Riders Trust MOTOPARTS
            </h2>
            <div className="mt-5 space-y-4">
              <div className="flex gap-3">
                <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold text-text-primary">Verified OEM &amp; Aftermarket</h3>
                  <p className="text-sm text-text-secondary">
                    Direct sourcing from authorized distributors with batch traceability.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Wrench className="h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold text-text-primary">Exact Bike Fitment Engine</h3>
                  <p className="text-sm text-text-secondary">
                    Save your motorcycle to My Garage and shop with zero guesswork.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Zap className="h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold text-text-primary">Same-Day Dispatch</h3>
                  <p className="text-sm text-text-secondary">
                    Orders placed before 4 PM ship the same day from 4 regional hubs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-card border border-border bg-light p-6">
            {topReview ? (
              <>
                <div className="flex items-center gap-1 text-primary">
                  {Array.from({ length: topReview.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-base font-medium text-text-primary">&ldquo;{topReview.comment}&rdquo;</p>
                <p className="mt-3 text-xs font-semibold text-text-secondary">— {topReview.userName}</p>
              </>
            ) : (
              <>
                <h3 className="font-heading text-lg font-bold uppercase text-text-primary">
                  Garage Fitment &amp; Support
                </h3>
                <p className="mt-2 text-sm text-text-secondary leading-relaxed">
                  Add your motorcycle to <Link href="/garage" className="font-semibold text-primary hover:underline">My Garage</Link> to automatically check part compatibility across {products.length} catalog SKUs, or explore parts visually by assembly zone.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/garage" className="btn-primary px-4 py-2 text-xs">
                    Open My Garage
                  </Link>
                  <Link href="/shop-by-bike" className="btn-outline px-4 py-2 text-xs">
                    Select Motorcycle
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="bg-dark-secondary py-10 text-white border-t border-dark-tertiary">
        <div className="container-main flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-3">
            <Mail className="h-6 w-6 text-primary" />
            <div>
              <h3 className="font-heading text-xl font-bold uppercase">Get Rider Deals &amp; Restock Alerts</h3>
              <p className="text-xs text-text-secondary">No spam. Only genuine part drops and weekend ride offers.</p>
            </div>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-button border border-dark-tertiary bg-dark px-4 py-2.5 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
            <button type="submit" disabled={submitting} className="btn-primary shrink-0 px-5">
              {submitting ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  )
}
