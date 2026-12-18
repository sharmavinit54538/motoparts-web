'use client'

import { useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, Package, ArrowRight } from 'lucide-react'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchOrderDetailThunk } from '@/redux/slices/ordersSlice'
import { formatCurrency } from '@/lib/utils'

function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')?.trim() || ''
  const dispatch = useAppDispatch()

  const accessToken = useAppSelector((s) => s.auth.accessToken)
  const orders = useAppSelector((s) => s.orders.orders)
  const selectedOrder = useAppSelector((s) => s.orders.selectedOrder)

  const order =
    (selectedOrder && (selectedOrder.id === orderId || selectedOrder.orderNumber === orderId)
      ? selectedOrder
      : null) ||
    orders.find((o) => o.id === orderId || o.orderNumber === orderId) ||
    null

  useEffect(() => {
    if (orderId && accessToken && !order) {
      dispatch(fetchOrderDetailThunk(orderId))
    }
  }, [dispatch, orderId, accessToken, order])

  return (
    <div className="container-main py-16">
      <div className="mx-auto max-w-lg rounded-card border border-border bg-light-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          Order Confirmed!
        </h1>
        {order ? (
          <>
            <p className="mt-2 text-sm text-text-secondary">
              Thank you for riding with MOTOPARTS. Your order{' '}
              <strong className="text-text-primary">{order.orderNumber || order.id}</strong> is{' '}
              <strong className="capitalize text-text-primary">{order.status.replace(/_/g, ' ')}</strong>{' '}
              and queued for dispatch.
            </p>
            <div className="mt-5 rounded-button border border-border bg-light p-4 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-text-secondary">Total Paid / Payable</span>
                <span className="font-bold text-text-primary">{formatCurrency(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Payment Method</span>
                <span className="font-semibold uppercase text-text-primary">{order.paymentMethod}</span>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between">
                  <span className="text-text-secondary">Tracking ID</span>
                  <span className="font-mono font-semibold text-text-primary">{order.trackingNumber}</span>
                </div>
              )}
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-text-secondary">
            {orderId
              ? `Your order reference ${orderId} has been recorded. Sign in or open My Orders to inspect live status.`
              : 'View your placed orders and tracking details anytime from your account.'}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={order ? `/account/orders/${encodeURIComponent(order.id)}` : '/account/orders'}
            className="btn-primary"
          >
            <Package className="h-4 w-4" /> Track Order
          </Link>
          <Link href="/shop" className="btn-outline">
            Continue Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function OrderConfirmationPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="container-main py-16 text-center text-sm text-text-secondary">Loading order...</div>}>
        <OrderConfirmationContent />
      </Suspense>
    </StorefrontShell>
  )
}
