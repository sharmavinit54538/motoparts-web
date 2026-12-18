import Link from 'next/link'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { BikeSelector } from '@/components/product/BikeSelector'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { fetchServerBikeBrands } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function ShopByBikePage() {
  const bikeBrands = await fetchServerBikeBrands()

  return (
    <StorefrontShell>
      <div className="bg-dark py-10 text-white">
        <div className="container-main">
          <h1 className="font-heading text-3xl font-bold uppercase md:text-4xl">
            Shop by Motorcycle
          </h1>
          <p className="mt-1 mb-6 text-sm text-text-secondary">
            Select your motorcycle brand, model, year, and variant to filter guaranteed-fit spare parts.
          </p>
          <BikeSelector bikeBrands={bikeBrands} />
        </div>
      </div>

      <div className="container-main py-10">
        <Breadcrumb items={[{ label: 'Shop by Bike' }]} />
        <h2 className="mb-6 font-heading text-2xl font-bold uppercase text-text-primary">
          Supported Motorcycle Brands ({bikeBrands.length})
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {bikeBrands.map((brand) => (
            <Link
              key={brand.id}
              href={`/shop?bikeBrand=${brand.id}`}
              className="card border border-border p-4 hover:border-primary"
            >
              <h3 className="font-heading text-lg font-bold text-text-primary">{brand.name}</h3>
              <p className="mt-1 text-xs text-text-secondary">{brand.models.length} Models</p>
            </Link>
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
