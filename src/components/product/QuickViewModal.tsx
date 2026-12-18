'use client'

import Image from 'next/image'
import Link from 'next/link'
import { X, ShoppingCart, Heart, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Product } from '@/types'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { addToCartThunk } from '@/redux/slices/cartSlice'
import { toggleWishlistThunk } from '@/redux/slices/wishlistSlice'
import { getPrimaryBikeFromList } from '@/redux/slices/garageSlice'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { RatingDisplay } from '@/components/ui/RatingDisplay'
import { CompatibilityIndicator } from '@/components/ui/CompatibilityIndicator'

interface QuickViewModalProps {
  product: Product | null
  onClose: () => void
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const dispatch = useAppDispatch()
  const productIds = useAppSelector((s) => s.wishlist.productIds)
  const bikes = useAppSelector((s) => s.garage.bikes)
  const primaryBike = getPrimaryBikeFromList(bikes)

  if (!product) return null

  const wishlisted = productIds.includes(product.id)
  const compatibilityStatus = (() => {
    if (product.isUniversalFit) return 'confirmed' as const
    if (!primaryBike) return 'unverified' as const
    const match = product.compatibleBikes.find(
      (b) => b.brandId === primaryBike.brandId && b.modelId === primaryBike.modelId
    )
    return match ? match.compatibility : ('unverified' as const)
  })()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-card bg-light-white shadow-2xl animate-scale-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-light text-text-primary hover:bg-dark hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative aspect-square bg-light">
            <Image
              src={product.images[0] || '/images/engine.svg'}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 336px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="badge-primary">{product.isOEM ? 'OEM Genuine' : 'Aftermarket'}</span>
                <span className="text-xs text-text-secondary">SKU: {product.sku}</span>
              </div>
              <h3 className="mt-2 font-heading text-xl font-bold text-text-primary">{product.name}</h3>
              <p className="mt-1 text-xs font-medium text-text-secondary">{product.brandName}</p>
              <div className="mt-2 flex items-center gap-3">
                <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} />
                <CompatibilityIndicator
                  status={compatibilityStatus}
                  bikeName={primaryBike ? `${primaryBike.brandName} ${primaryBike.modelName}` : undefined}
                  compact
                />
              </div>
              <div className="mt-3">
                <PriceDisplay
                  price={product.price}
                  originalPrice={product.originalPrice}
                  discount={product.discount}
                  size="lg"
                />
              </div>
              <p className="mt-3 text-sm text-text-secondary leading-relaxed">{product.shortDescription}</p>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={async () => {
                    try {
                      await dispatch(addToCartThunk({ productId: product.id, quantity: 1 })).unwrap()
                      toast.success(`Added ${product.name} to cart`)
                      onClose()
                    } catch (err) {
                      toast.error(typeof err === 'string' ? err : 'Failed to add to cart')
                    }
                  }}
                  className="btn-primary flex-1"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await dispatch(toggleWishlistThunk(product.id)).unwrap()
                      toast(res.added ? 'Saved to wishlist' : 'Removed from wishlist')
                    } catch {
                      toast.error('Could not update wishlist')
                    }
                  }}
                  aria-label="Wishlist"
                  className="btn-outline px-3"
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
                </button>
              </div>
              <Link
                href={`/products/${product.slug || product.id}`}
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                View Full Specifications <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
