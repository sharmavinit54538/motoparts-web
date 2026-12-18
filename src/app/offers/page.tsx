import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { ProductCard } from '@/components/product/ProductCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { fetchServerProducts, fetchServerPublicOffers } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function OffersPage() {
  const [coupons, products] = await Promise.all([
    fetchServerPublicOffers(),
    fetchServerProducts(100),
  ])
  const discounted = products.filter((p) => p.discount >= 10).slice(0, 12)

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12">
        <Breadcrumb items={[{ label: 'Offers & Deals' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          Deals, Coupons &amp; Rider Offers
        </h1>
        <p className="mt-1 mb-6 text-sm text-text-secondary">
          Apply these verified coupon codes at checkout for instant savings.
        </p>

        <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {coupons.map((c) => (
            <div key={c.id} className="rounded-card border-2 border-dashed border-primary/50 bg-primary/5 p-5">
              <span className="inline-block rounded bg-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
                {c.code}
              </span>
              <p className="mt-2 font-semibold text-text-primary">{c.description}</p>
              <p className="mt-1 text-xs text-text-secondary">Min. order ₹{c.minOrderAmount}</p>
            </div>
          ))}
        </div>

        <h2 className="mb-4 font-heading text-2xl font-bold uppercase text-text-primary">
          Top Discounted Parts
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-5">
          {discounted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
