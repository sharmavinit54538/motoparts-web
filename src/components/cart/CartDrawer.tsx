'use client'

import Link from 'next/link'
import Image from 'next/image'
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  calculateCartTotals,
  removeCartItemThunk,
  setDrawerOpen,
  updateCartItemQtyThunk,
} from '@/redux/slices/cartSlice'
import { formatCurrency } from '@/lib/utils'
import { QuantitySelector } from '@/components/ui/QuantitySelector'

export function CartDrawer() {
  const dispatch = useAppDispatch()
  const items = useAppSelector((s) => s.cart.items)
  const couponCode = useAppSelector((s) => s.cart.couponCode)
  const serverTotals = useAppSelector((s) => s.cart.totals)
  const freeShippingThreshold = useAppSelector((s) => s.cart.freeShippingThreshold)
  const isDrawerOpen = useAppSelector((s) => s.cart.isDrawerOpen)
  const { subtotal, itemCount } = calculateCartTotals(items, couponCode, serverTotals)

  if (!isDrawerOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-dark/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-light-white shadow-2xl animate-slide-up md:animate-fade-in">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-xl font-bold text-text-primary">
              Your Cart ({itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setDrawerOpen(false))}
            aria-label="Close cart drawer"
            className="rounded-full p-1.5 text-text-secondary hover:bg-light hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-12 w-12 text-text-secondary/50" />
              <p className="font-heading text-lg font-semibold text-text-primary">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                Add genuine spare parts or performance upgrades to get started.
              </p>
              <Link
                href="/shop"
                onClick={() => dispatch(setDrawerOpen(false))}
                className="btn-primary mt-5"
              >
                Explore Spare Parts
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-card border border-border p-3"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-button bg-light">
                    <Image
                      src={item.product.images[0] || '/images/engine.svg'}
                      alt={item.product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.product.slug || item.product.id}`}
                        onClick={() => dispatch(setDrawerOpen(false))}
                        className="line-clamp-2 text-sm font-medium text-text-primary hover:text-primary"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => dispatch(removeCartItemThunk(item.productId))}
                        aria-label="Remove item"
                        className="text-text-secondary hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <QuantitySelector
                        value={item.quantity}
                        max={item.product.stock || 10}
                        onChange={(qty) =>
                          dispatch(updateCartItemQtyThunk({ productId: item.productId, quantity: qty }))
                        }
                        size="sm"
                      />
                      <span className="text-sm font-bold text-text-primary">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-light p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-text-secondary">Subtotal</span>
              <span className="text-lg font-bold text-text-primary">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="mb-4 text-xs text-text-secondary">
              {subtotal >= freeShippingThreshold
                ? 'You unlocked FREE express shipping!'
                : `Add ${formatCurrency(freeShippingThreshold - subtotal)} more for free shipping.`}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => dispatch(setDrawerOpen(false))}
                className="btn-outline w-full justify-center"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => dispatch(setDrawerOpen(false))}
                className="btn-primary w-full justify-center"
              >
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
