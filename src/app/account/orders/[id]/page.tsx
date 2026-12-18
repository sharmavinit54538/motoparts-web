'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Download, RotateCcw, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  cancelOrderThunk,
  createReturnRequestThunk,
  downloadInvoiceThunk,
  fetchOrderDetailThunk,
  fetchOrderTrackingThunk,
} from '@/redux/slices/ordersSlice'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import type { ReturnReason } from '@/types/api'

const RETURN_REASON_OPTIONS: { value: ReturnReason; label: string }[] = [
  { value: 'defective', label: 'Defective / Faulty Part' },
  { value: 'wrong_item', label: 'Wrong Item Received' },
  { value: 'size_fit_issue', label: 'Size / Bike Fitment Issue' },
  { value: 'damaged_in_transit', label: 'Damaged in Transit' },
  { value: 'not_as_described', label: 'Not as Described' },
  { value: 'missing_parts', label: 'Missing Accessories / Parts' },
  { value: 'changed_mind', label: 'Changed Mind' },
  { value: 'other', label: 'Other' },
]

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const selectedOrder = useAppSelector((s) => s.orders.selectedOrder)
  const orders = useAppSelector((s) => s.orders.orders)
  const tracking = useAppSelector((s) => s.orders.tracking)

  const [loading, setLoading] = useState(true)
  const [returnItemId, setReturnItemId] = useState('')
  const [returnCategory, setReturnCategory] = useState<ReturnReason>('defective')
  const [returnReason, setReturnReason] = useState('')
  const [showReturnForm, setShowReturnForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      if (user) {
        await Promise.all([
          dispatch(fetchOrderDetailThunk(params.id)),
          dispatch(fetchOrderTrackingThunk(params.id)),
        ])
      }
      if (active) setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [dispatch, params.id, user])

  const order =
    (selectedOrder && (selectedOrder.id === params.id || selectedOrder.orderNumber === params.id)
      ? selectedOrder
      : null) ||
    orders.find((o) => o.id === params.id || o.orderNumber === params.id) ||
    null

  useEffect(() => {
    if (order?.items?.length && !returnItemId) {
      setReturnItemId(order.items[0].id)
    }
  }, [order, returnItemId])

  const handleDownloadInvoice = async () => {
    if (!order) return
    try {
      await dispatch(
        downloadInvoiceThunk({
          orderId: order.id,
          filename: `MOTOPARTS-Invoice-${order.orderNumber || order.id}.pdf`,
        })
      ).unwrap()
      toast.success(`Invoice downloaded for ${order.orderNumber || order.id}`)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not download invoice PDF'))
    }
  }

  const handleCancelOrder = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      await dispatch(
        cancelOrderThunk({
          orderId: order.id,
          reason: 'Customer requested cancellation',
        })
      ).unwrap()
      toast.success('Order cancelled and stock restored')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Cannot cancel order'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleRequestReturn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order || returnReason.trim().length < 5) {
      toast.error('Please enter return details (minimum 5 characters)')
      return
    }
    const targetItem = order.items.find((i) => i.id === returnItemId) || order.items[0]
    if (!targetItem) {
      toast.error('No order items available to return')
      return
    }
    setSubmitting(true)
    try {
      await dispatch(
        createReturnRequestThunk({
          order_id: order.id,
          items: [
            {
              order_item_id: targetItem.id,
              quantity: targetItem.quantity,
              reason: returnCategory,
              reason_detail: returnReason.trim(),
            },
          ],
        })
      ).unwrap()
      setShowReturnForm(false)
      setReturnReason('')
      await dispatch(fetchOrderDetailThunk(order.id))
      toast.success('Return request submitted')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit return request'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading && !order) {
    return (
      <StorefrontShell>
        <div className="container-main py-16 text-center text-sm text-text-secondary">
          Loading order details...
        </div>
      </StorefrontShell>
    )
  }

  if (!order) {
    return (
      <StorefrontShell>
        <div className="container-main py-12">
          <EmptyState
            title="Order not found"
            description="We could not locate this order for your current account."
            actionLabel="View All Orders"
            actionHref="/account/orders"
          />
        </div>
      </StorefrontShell>
    )
  }

  const canCancel = ['pending', 'confirmed', 'processing', 'packed'].includes(order.status)
  const canReturn = order.status === 'delivered'
  const timeline =
    tracking?.timeline && tracking.timeline.length > 0 ? tracking.timeline : order.timeline

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb
          items={[
            { label: 'Account', href: '/account' },
            { label: 'Orders', href: '/account/orders' },
            { label: order.orderNumber || order.id },
          ]}
        />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
              Order {order.orderNumber || order.id}
            </h1>
            <p className="text-sm text-text-secondary">
              Status:{' '}
              <strong className="capitalize text-text-primary">{order.status.replace(/_/g, ' ')}</strong> ·{' '}
              Tracking: {order.trackingNumber || tracking?.tracking_number || 'Pending'} · Placed{' '}
              {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canCancel && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCancelOrder}
                className="btn-outline border-error/40 text-error hover:bg-error/5 text-xs"
              >
                <XCircle className="h-4 w-4" /> Cancel Order
              </button>
            )}
            {canReturn && (
              <button
                type="button"
                onClick={() => setShowReturnForm((prev) => !prev)}
                className="btn-outline text-xs"
              >
                <RotateCcw className="h-4 w-4" /> Request Return
              </button>
            )}
            <button type="button" onClick={handleDownloadInvoice} className="btn-outline text-xs">
              <Download className="h-4 w-4" /> Download Invoice (PDF)
            </button>
          </div>
        </div>

        {showReturnForm && (
          <form
            onSubmit={handleRequestReturn}
            className="mb-6 rounded-card border border-border bg-light-white p-5 space-y-3"
          >
            <h2 className="font-heading text-lg font-bold uppercase">Request Return</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Item to Return</label>
                <select
                  value={returnItemId}
                  onChange={(e) => setReturnItemId(e.target.value)}
                  className="input text-xs"
                >
                  {order.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.productName} (Qty: {item.quantity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Reason Category</label>
                <select
                  value={returnCategory}
                  onChange={(e) => setReturnCategory(e.target.value as ReturnReason)}
                  className="input text-xs"
                >
                  {RETURN_REASON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <textarea
              required
              minLength={5}
              rows={3}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="Describe the issue with the part..."
              className="input"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={submitting} className="btn-primary text-xs">
                {submitting ? 'Submitting...' : 'Submit Return Request'}
              </button>
              <button
                type="button"
                onClick={() => setShowReturnForm(false)}
                className="btn-outline text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-card border border-border bg-light-white p-5">
              <h2 className="mb-4 font-heading text-xl font-bold uppercase">Order Tracking Timeline</h2>
              <div className="space-y-4">
                {timeline.map((t) => (
                  <div key={t.id} className="flex items-start gap-3">
                    {t.completed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-text-secondary" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{t.title}</p>
                      <p className="text-xs text-text-secondary">{t.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-card border border-border bg-light-white p-5">
              <h2 className="mb-4 font-heading text-xl font-bold uppercase">Items</h2>
              <div className="divide-y divide-border">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium text-text-primary">{item.productName}</p>
                      <p className="text-xs text-text-secondary">
                        {item.brandName} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold">{formatCurrency(item.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-card border border-border bg-light-white p-5 text-sm space-y-2">
              <h3 className="font-heading text-lg font-bold uppercase">Payment Summary</h3>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-bold">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-light-white p-5 text-xs space-y-1 text-text-secondary">
              <h3 className="font-heading text-base font-bold uppercase text-text-primary">
                Delivery Address
              </h3>
              <p className="font-semibold text-text-primary">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
              <p>{order.shippingAddress.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
