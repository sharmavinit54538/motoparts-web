'use client'

import { CheckCircle2, Circle, Download } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const orders = useAuthStore((s) => s.orders)
  const order = orders.find((o) => o.id === params.id) || orders[0]

  if (!order) {
    return (
      <StorefrontShell>
        <div className="container-main py-12">
          <EmptyState
            title="Order not found"
            description="We could not locate this order in your history."
            actionLabel="View All Orders"
            actionHref="/account/orders"
          />
        </div>
      </StorefrontShell>
    )
  }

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
              Tracking: {order.trackingNumber} · Placed {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => toast.success(`Downloading GST Invoice for ${order.id}`)}
            className="btn-outline text-xs"
          >
            <Download className="h-4 w-4" /> Download Invoice
          </button>
        </div>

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
                      <p className="text-xs text-text-secondary">Qty: {item.quantity}</p>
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
              <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.shipping)}</span></div>
              <div className="flex justify-between"><span>GST</span><span>{formatCurrency(order.tax)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 font-bold">
                <span>Total</span><span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
