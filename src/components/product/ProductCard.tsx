'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingCart, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { Product } from '@/types'
import { useCartStore } from '@/store/useCartStore'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useGarageStore, getPrimaryBikeFromList } from '@/store/useGarageStore'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { RatingDisplay } from '@/components/ui/RatingDisplay'
import { CompatibilityIndicator } from '@/components/ui/CompatibilityIndicator'

interface ProductCardProps {
  product: Product
  onQuickView?: (product: Product) => void
  layout?: 'grid' | 'list'
}

export function ProductCard({ product, onQuickView, layout = 'grid' }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const productIds = useWishlistStore((s) => s.productIds)
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist)
  const bikes = useGarageStore((s) => s.bikes)
  const primaryBike = getPrimaryBikeFromList(bikes)

  const wishlisted = productIds.includes(product.id)
  const isOutOfStock = product.stock <= 0

  const compatibilityStatus = (() => {
    if (!primaryBike) return 'unverified' as const
    const match = product.compatibleBikes.find(
      (b) => b.brandId === primaryBike.brandId && b.modelId === primaryBike.modelId
    )
    return match ? match.compatibility : ('unverified' as const)
  })()

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (isOutOfStock) return
    const res = await addItem(product, 1)
    if (res.ok) toast.success(`Added ${product.name} to cart`)
    else toast.error(res.error || 'Could not add item to cart')
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    const added = await toggleWishlist(product.id)
    toast(added ? 'Saved to wishlist' : 'Removed from wishlist')
  }

  if (layout === 'list') {
    return (
      <div className="card flex flex-col sm:flex-row overflow-hidden border border-border bg-light-white">
        <Link
          href={`/products/${product.id}`}
          className="relative aspect-square w-full sm:w-52 shrink-0 bg-light overflow-hidden"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, 208px"
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
          <span
            className={`absolute left-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              product.isOEM ? 'bg-dark text-white' : 'bg-primary text-white'
            }`}
          >
            {product.isOEM ? 'OEM Genuine' : 'Aftermarket'}
          </span>
        </Link>
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-text-secondary">{product.brandName}</p>
                <Link
                  href={`/products/${product.id}`}
                  className="mt-0.5 line-clamp-2 text-base font-medium text-text-primary hover:text-primary transition-colors"
                >
                  {product.name}
                </Link>
              </div>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className="rounded-full p-2 text-text-secondary hover:bg-light hover:text-primary transition"
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
              </button>
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs text-text-secondary">{product.shortDescription}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} />
              <CompatibilityIndicator
                status={compatibilityStatus}
                bikeName={primaryBike ? `${primaryBike.brandName} ${primaryBike.modelName}` : undefined}
                compact
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div>
              <PriceDisplay
                price={product.price}
                originalPrice={product.originalPrice}
                discount={product.discount}
              />
              <p className={`mt-0.5 text-xs font-medium ${isOutOfStock ? 'text-error' : 'text-success'}`}>
                {isOutOfStock ? 'Out of Stock' : `In Stock (${product.stock} left)`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {onQuickView && (
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="btn-outline px-3 py-2 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Quick View
                </button>
              )}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="btn-primary px-4 py-2 text-xs"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card group flex h-full flex-col overflow-hidden border border-border bg-light-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-light">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <span
          className={`absolute left-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            product.isOEM ? 'bg-dark text-white' : 'bg-primary text-white'
          }`}
        >
          {product.isOEM ? 'OEM' : 'Performance'}
        </span>
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-light-white/90 text-text-primary shadow-sm backdrop-blur-sm transition hover:bg-primary hover:text-white"
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="Quick view"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-light-white/90 text-text-primary shadow-sm backdrop-blur-sm transition hover:bg-dark hover:text-white"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
              {product.brandName}
            </span>
            <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} />
          </div>
          <Link
            href={`/products/${product.id}`}
            className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-text-primary hover:text-primary transition-colors"
          >
            {product.name}
          </Link>
          <div className="mt-2 space-y-1">
            <CompatibilityIndicator
              status={compatibilityStatus}
              bikeName={primaryBike ? primaryBike.modelName : undefined}
              compact
            />
            {product.compatibleBikes[0] && (
              <p className="truncate text-[11px] text-text-secondary">
                Fits: {product.compatibleBikes[0].brandName} {product.compatibleBikes[0].modelName}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 border-t border-border pt-3">
          <PriceDisplay
            price={product.price}
            originalPrice={product.originalPrice}
            discount={product.discount}
            size="sm"
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className={`text-[11px] font-medium ${isOutOfStock ? 'text-error' : 'text-success'}`}>
              {isOutOfStock ? 'Out of Stock' : 'In Stock'}
            </span>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="btn-primary flex-1 px-3 py-2 text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
