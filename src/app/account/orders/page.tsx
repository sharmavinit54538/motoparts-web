'use client'

import Link from 'next/link'
import { useAuthStore } from '@/store/useAuthStore'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function OrdersPage() {
  const orders = useAuthStore((s) => s.orders)

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Account', href: '/account' }, { label: 'My Orders' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          My Orders ({orders.length})
        </h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card border border-border p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <div>
                  <p className="font-heading text-lg font-bold text-text-primary">{order.id}</p>
                  <p className="text-xs text-text-secondary">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="badge-primary uppercase">{order.status.replace(/_/g, ' ')}</span>
                  <span className="font-bold text-text-primary">{formatCurrency(order.total)}</span>
                  <Link href={`/account/orders/${order.id}`} className="btn-outline px-3 py-1.5 text-xs">
                    View Details
                  </Link>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-secondary">
                {order.items.map((item) => (
                  <span key={item.id} className="rounded bg-light px-2.5 py-1 text-text-primary">
                    {item.quantity} × {item.productName}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
