'use client'

import { Product } from '@/types'
import { useWishlistStore } from '@/store/useWishlistStore'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductCard } from '@/components/product/ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'

export function WishlistClient({ products }: { products: Product[] }) {
  const productIds = useWishlistStore((s) => s.productIds)
  const clearWishlist = useWishlistStore((s) => s.clearWishlist)
  const items = products.filter((p) => productIds.includes(p.id))

  return (
    <div className="container-main py-8 md:py-10">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
            Saved Wishlist ({items.length})
          </h1>
          <p className="text-sm text-text-secondary">
            Parts you&apos;ve bookmarked for your next service or upgrade.
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={() => clearWishlist()} className="btn-outline text-xs">
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart icon on any spare part to save it here."
          actionLabel="Browse Spare Parts"
          actionHref="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
