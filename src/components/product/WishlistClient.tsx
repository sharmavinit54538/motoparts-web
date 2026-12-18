'use client'

import { toast } from 'sonner'
import { Product } from '@/types'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { clearWishlistThunk } from '@/redux/slices/wishlistSlice'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductCard } from '@/components/product/ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'

export function WishlistClient({ products }: { products: Product[] }) {
  const dispatch = useAppDispatch()
  const productIds = useAppSelector((s) => s.wishlist.productIds)
  const wishlistItems = useAppSelector((s) => s.wishlist.items)

  const items = productIds
    .map(
      (id) =>
        wishlistItems.find((w) => w.productId === id)?.product ||
        products.find((p) => p.id === id)
    )
    .filter((p): p is Product => Boolean(p))

  const handleClear = async () => {
    try {
      await dispatch(clearWishlistThunk()).unwrap()
      toast('Wishlist cleared')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not clear wishlist'))
    }
  }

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
          <button type="button" onClick={handleClear} className="btn-outline text-xs">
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
