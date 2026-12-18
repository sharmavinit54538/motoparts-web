'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Trash2, Bookmark, Tag, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  applyCartCouponThunk,
  calculateCartTotals,
  moveSavedToCartThunk,
  removeCartCouponThunk,
  removeCartItemThunk,
  saveForLaterThunk,
  updateCartItemQtyThunk,
} from '@/redux/slices/cartSlice'
import { formatCurrency } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { QuantitySelector } from '@/components/ui/QuantitySelector'
import { EmptyState } from '@/components/ui/EmptyState'

export default function CartPage() {
  const dispatch = useAppDispatch()
  const items = useAppSelector((s) => s.cart.items)
  const savedForLater = useAppSelector((s) => s.cart.savedForLater)
  const couponCode = useAppSelector((s) => s.cart.couponCode)
  const freeShippingThreshold = useAppSelector((s) => s.cart.freeShippingThreshold)
  const serverTotals = useAppSelector((s) => s.cart.totals)

  const [couponInput, setCouponInput] = useState('')
  const { subtotal, discount, shipping, tax, total, itemCount } = calculateCartTotals(
    items,
    couponCode,
    serverTotals
  )

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!couponInput.trim()) return
    try {
      await dispatch(applyCartCouponThunk(couponInput.trim())).unwrap()
      toast.success(`Coupon ${couponInput.trim().toUpperCase()} applied`)
      setCouponInput('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or inapplicable coupon code'))
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Shopping Cart' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          Shopping Cart ({itemCount} {itemCount === 1 ? 'Item' : 'Items'})
        </h1>

        {items.length === 0 ? (
          <EmptyState
            title="Your shopping cart is empty"
            description="Explore genuine OEM parts, brake pads, chain kits, and synthetic oils."
            actionLabel="Continue Shopping"
            actionHref="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="card flex flex-col gap-4 border border-border p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-button bg-light">
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-text-secondary">{item.product.brandName}</p>
                    <Link
                      href={`/products/${item.product.slug || item.product.id}`}
                      className="font-medium text-text-primary hover:text-primary"
                    >
                      {item.product.name}
                    </Link>
                    <p className="mt-1 text-xs text-success">Exact Fitment Verified</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <QuantitySelector
                        value={item.quantity}
                        max={item.product.stock || 10}
                        onChange={(q) =>
                          dispatch(updateCartItemQtyThunk({ productId: item.productId, quantity: q }))
                        }
                        size="sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await dispatch(saveForLaterThunk(item.productId)).unwrap()
                            toast('Saved for later')
                          } catch (err) {
                            toast.error(getErrorMessage(err, 'Could not save for later'))
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-primary"
                      >
                        <Bookmark className="h-3.5 w-3.5" /> Save for later
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await dispatch(removeCartItemThunk(item.productId)).unwrap()
                          } catch (err) {
                            toast.error(getErrorMessage(err, 'Could not remove item'))
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-text-primary">
                      {formatCurrency(item.product.price * item.quantity)}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {formatCurrency(item.product.price)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-card border border-border bg-light-white p-5 space-y-4">
                <h2 className="font-heading text-xl font-bold uppercase text-text-primary">
                  Order Summary
                </h2>

                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter coupon code"
                      className="input py-2 pl-8 text-xs"
                    />
                  </div>
                  <button type="submit" className="btn-secondary px-4 py-2 text-xs">
                    Apply
                  </button>
                </form>

                {couponCode && (
                  <div className="flex items-center justify-between rounded bg-success/10 px-3 py-1.5 text-xs text-success">
                    <span>Applied: <strong>{couponCode}</strong></span>
                    <button
                      type="button"
                      onClick={async () => {
                        await dispatch(removeCartCouponThunk())
                        toast('Coupon removed')
                      }}
                      className="underline"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-2 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Subtotal</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Coupon Discount</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-text-secondary">
                      Shipping {freeShippingThreshold > 0 ? `(Free above ${formatCurrency(freeShippingThreshold)})` : ''}
                    </span>
                    <span className="font-medium">{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Estimated GST (18%)</span>
                    <span className="font-medium">{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-text-primary">
                    <span>Order Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="btn-primary w-full justify-center py-3">
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/shop" className="btn-outline w-full justify-center py-2.5 text-xs">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}

        {savedForLater.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 font-heading text-xl font-bold uppercase text-text-primary">
              Saved for Later ({savedForLater.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {savedForLater.map((p) => (
                <div key={p.id} className="card flex items-center justify-between border border-border p-4">
                  <div>
                    <p className="text-sm font-medium text-text-primary">{p.name}</p>
                    <p className="text-sm font-bold text-primary">{formatCurrency(p.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await dispatch(moveSavedToCartThunk(p.id)).unwrap()
                        toast.success('Moved to cart')
                      } catch (err) {
                        toast.error(getErrorMessage(err, 'Could not move item to cart'))
                      }
                    }}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    Move to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  )
}
