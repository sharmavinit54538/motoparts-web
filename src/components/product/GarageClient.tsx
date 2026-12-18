'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Bike, CheckCircle2, Trash2, Star, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { BikeBrand, Product } from '@/types'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  fetchGarageCompatiblePartsThunk,
  getPrimaryBikeFromList,
  removeGarageBikeThunk,
  setPrimaryGarageBikeThunk,
} from '@/redux/slices/garageSlice'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { BikeSelector } from '@/components/product/BikeSelector'
import { ProductCard } from '@/components/product/ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'

export function GarageClient({
  bikeBrands,
  products,
}: {
  bikeBrands: BikeBrand[]
  products: Product[]
}) {
  const dispatch = useAppDispatch()
  const bikes = useAppSelector((s) => s.garage.bikes)
  const serverCompatibleParts = useAppSelector((s) => s.garage.compatibleParts)
  const user = useAppSelector((s) => s.auth.user)
  const primaryBike = getPrimaryBikeFromList(bikes)

  useEffect(() => {
    if (user && primaryBike?.id) {
      dispatch(fetchGarageCompatiblePartsThunk({ limit: 4 }))
    }
  }, [dispatch, user, primaryBike?.id])

  const compatibleParts = primaryBike
    ? serverCompatibleParts.length > 0
      ? serverCompatibleParts.slice(0, 4)
      : products
          .filter(
            (p) =>
              p.isUniversalFit ||
              p.compatibleBikes.some(
                (b) => b.brandId === primaryBike.brandId || b.brandName === primaryBike.brandName
              )
          )
          .slice(0, 4)
    : []

  return (
    <div className="container-main py-8 md:py-10">
      <Breadcrumb items={[{ label: 'My Garage' }]} />

      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          My Motorcycle Garage
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your motorcycles for instant part compatibility checks across MOTOPARTS.
        </p>
      </div>

      <div className="mb-8">
        <BikeSelector bikeBrands={bikeBrands} />
      </div>

      <h2 className="mb-4 font-heading text-xl font-bold uppercase text-text-primary">
        Saved Motorcycles ({bikes.length})
      </h2>

      {bikes.length === 0 ? (
        <EmptyState
          title="Your garage is empty"
          description="Use the selector above to add your motorcycle and unlock exact fitment filtering."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bikes.map((bike) => (
            <div
              key={bike.id}
              className={`card flex flex-col justify-between border-2 p-5 ${
                bike.isPrimary ? 'border-primary bg-primary/5' : 'border-border bg-light-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-button bg-dark text-primary">
                      <Bike className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-text-secondary">
                        {bike.brandName} · {bike.year}
                      </p>
                      <h3 className="font-heading text-xl font-bold text-text-primary">
                        {bike.modelName}
                      </h3>
                    </div>
                  </div>
                  {bike.isPrimary && (
                    <span className="badge-primary flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Primary
                    </span>
                  )}
                </div>
                <p className="mt-3 text-xs text-text-secondary">Variant: {bike.variantName}</p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3">
                {!bike.isPrimary ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await dispatch(setPrimaryGarageBikeThunk(bike.id)).unwrap()
                        toast.success(`${bike.modelName} set as primary motorcycle`)
                      } catch (err) {
                        toast.error(getErrorMessage(err, 'Could not set primary motorcycle'))
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Star className="h-3.5 w-3.5" /> Set Primary
                  </button>
                ) : (
                  <Link
                    href={`/shop?bikeBrand=${bike.brandId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Shop Parts <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await dispatch(removeGarageBikeThunk(bike.id)).unwrap()
                      toast('Motorcycle removed from garage')
                    } catch (err) {
                      toast.error(getErrorMessage(err, 'Could not remove motorcycle'))
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {primaryBike && compatibleParts.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 font-heading text-2xl font-bold uppercase text-text-primary">
            Recommended for Your {primaryBike.brandName} {primaryBike.modelName}
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {compatibleParts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
