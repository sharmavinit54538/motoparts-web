import Link from 'next/link'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { getAllPartBrands } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function BrandsPage() {
  const brands = getAllPartBrands()

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12">
        <Breadcrumb items={[{ label: 'Brands' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase tracking-tight text-text-primary">
          Shop by Manufacturer &amp; Brand
        </h1>
        <p className="mt-1 mb-8 text-sm text-text-secondary">
          Authorized OEM and aftermarket performance brands trusted by riders.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.id}`}
              className="card flex flex-col justify-between border border-border p-5 hover:border-primary"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold text-text-primary">{brand.name}</h2>
                  <span className={brand.isOEM ? 'badge-primary' : 'badge bg-dark text-white'}>
                    {brand.isOEM ? 'OEM' : 'Performance'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-text-secondary leading-relaxed">{brand.description}</p>
              </div>
              <p className="mt-4 text-xs font-semibold text-primary">
                View {brand.productCount} Parts →
              </p>
            </Link>
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
