'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Download, RotateCcw, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { Order } from '@/types'

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const orders = useAuthStore((s) => s.orders)
  const refreshOrders = useAuthStore((s) => s.refreshOrders)
  const storeOrder = orders.find((o) => o.id === params.id) || null
  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(!storeOrder)
  const [returnReason, setReturnReason] = useState('')
  const [showReturnForm, setShowReturnForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (storeOrder) {
      setFetchedOrder(storeOrder)
      setLoading(false)
      return
    }
    let cancelled = false
    fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.order) setFetchedOrder(data.order)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [params.id, storeOrder])

  const order = storeOrder || fetchedOrder

  const handleDownloadInvoice = () => {
    if (!order) return
    const lines = [
      'MOTOPARTS TAX INVOICE (GST)',
      '===========================',
      `Order ID      : ${order.id}`,
      `Date          : ${formatDate(order.createdAt)}`,
      `Status        : ${order.status.toUpperCase()}`,
      `Payment Method: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus.toUpperCase()})`,
      `Tracking No.  : ${order.trackingNumber || 'Pending dispatch'}`,
      '',
      'SHIPPING ADDRESS:',
      `${order.shippingAddress.name} (${order.shippingAddress.phone})`,
      `${order.shippingAddress.addressLine1}`,
      `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
      '',
      'ITEMS:',
      ...order.items.map(
        (i, idx) =>
          `${idx + 1}. ${i.productName} (${i.brandName}) x ${i.quantity} @ ${formatCurrency(i.price)} = ${formatCurrency(i.total)}`
      ),
      '',
      `Subtotal : ${formatCurrency(order.subtotal)}`,
      ...(order.discount > 0 ? [`Discount : -${formatCurrency(order.discount)}`] : []),
      `Shipping : ${formatCurrency(order.shipping)}`,
      `GST (18%): ${formatCurrency(order.tax)}`,
      `TOTAL    : ${formatCurrency(order.total)}`,
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `MOTOPARTS-Invoice-${order.id}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    toast.success(`Invoice downloaded for ${order.id}`)
  }

  const handleCancelOrder = async () => {
    if (!order) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Cannot cancel order')
        return
      }
      if (data.order) setFetchedOrder(data.order)
      await refreshOrders()
      toast.success('Order cancelled and item stock restored')
    } catch {
      toast.error('Network error cancelling order')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRequestReturn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order || returnReason.trim().length < 5) {
      toast.error('Please enter a return reason (minimum 5 characters)')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, reason: returnReason.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Could not submit return request')
        return
      }
      setShowReturnForm(false)
      setReturnReason('')
      await refreshOrders()
      toast.success('Return request submitted')
    } catch {
      toast.error('Network error submitting return')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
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

  const canCancel = !['shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'].includes(order.status)
  const canReturn = order.status === 'delivered'

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb
          items={[
            { label: 'Account', href: '/account' },
            { label: 'Orders', href: '/account/orders' },
            { label: order.id },
          ]}
        />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
              Order {order.id}
            </h1>
            <p className="text-sm text-text-secondary">
              Status: <strong className="capitalize text-text-primary">{order.status.replace(/_/g, ' ')}</strong> ·{' '}
              Tracking: {order.trackingNumber || 'Pending'} · Placed {formatDate(order.createdAt)}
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
              <Download className="h-4 w-4" /> Download Invoice
            </button>
          </div>
        </div>

        {showReturnForm && (
          <form onSubmit={handleRequestReturn} className="mb-6 rounded-card border border-border bg-light-white p-5 space-y-3">
            <h2 className="font-heading text-lg font-bold uppercase">Request Return</h2>
            <textarea
              required
              minLength={5}
              rows={3}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="Describe why you are returning this order..."
              className="input"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={submitting} className="btn-primary text-xs">
                {submitting ? 'Submitting...' : 'Submit Return Request'}
              </button>
              <button type="button" onClick={() => setShowReturnForm(false)} className="btn-outline text-xs">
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
                {order.timeline.map((t) => (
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
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span><span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping)}</span></div>
              <div className="flex justify-between"><span>GST (18%)</span><span>{formatCurrency(order.tax)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 font-bold">
                <span>Total</span><span>{formatCurrency(order.total)}</span>
              </div>
            </div>

            <div className="rounded-card border border-border bg-light-white p-5 text-xs space-y-1 text-text-secondary">
              <h3 className="font-heading text-base font-bold uppercase text-text-primary">Delivery Address</h3>
              <p className="font-semibold text-text-primary">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              <p>{order.shippingAddress.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
