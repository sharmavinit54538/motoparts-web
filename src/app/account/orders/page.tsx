'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, ChevronRight, Package } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchOrdersThunk } from '@/redux/slices/ordersSlice'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'

const STATUS_FILTERS = [
  { id: 'all', label: 'All Orders' },
  { id: 'on_the_way', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'returned', label: 'Returned' },
]

export default function OrdersPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const orders = useAppSelector((s) => s.orders.orders)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    if (user?.role === 'customer') {
      dispatch(fetchOrdersThunk())
    }
  }, [dispatch, user?.role])

  const filtered = orders.filter((o) => {
    const matchesQuery =
      !query.trim() ||
      o.id.toLowerCase().includes(query.toLowerCase()) ||
      (o.orderNumber && o.orderNumber.toLowerCase().includes(query.toLowerCase())) ||
      o.items.some((i) => i.productName.toLowerCase().includes(query.toLowerCase()))

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'on_the_way'
        ? ['pending', 'confirmed', 'processing', 'packed', 'ready_for_pickup', 'assigned', 'picked_up', 'shipped', 'out_for_delivery', 'rescheduled'].includes(o.status)
        : statusFilter === 'returned'
        ? ['returned', 'return_requested', 'return_approved', 'return_rejected', 'return_picked_up'].includes(o.status)
        : o.status === statusFilter

    return matchesQuery && matchesStatus
  })

  const getStatusDot = (status: string) => {
    if (status === 'delivered') return 'bg-success'
    if (status === 'cancelled' || status === 'returned') return 'bg-error'
    return 'bg-primary'
  }

  return (
    <StorefrontShell>
      <div className="container-main py-6 md:py-10">
        <Breadcrumb items={[{ label: 'Account', href: '/account' }, { label: 'My Orders' }]} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Filter Sidebar (Flipkart Style) */}
          <aside className="lg:col-span-3">
            <div className="rounded-card border border-border bg-light-white p-5">
              <h2 className="font-heading text-lg font-bold uppercase text-text-primary">
                Filters
              </h2>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Order Status
                </p>
                {STATUS_FILTERS.map((f) => (
                  <label key={f.id} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-text-primary">
                    <input
                      type="radio"
                      name="orderStatus"
                      checked={statusFilter === f.id}
                      onChange={() => setStatusFilter(f.id)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Orders List */}
          <div className="lg:col-span-9 space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your orders by part name or Order ID..."
                className="input pl-10 pr-4"
              />
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                title={orders.length === 0 ? 'No orders placed yet' : 'No matching orders'}
                description={
                  orders.length === 0
                    ? 'Once you complete an order, its live status and tracking updates will appear here.'
                    : 'Try changing your status filter or search query.'
                }
                actionLabel="Shop Spare Parts"
                actionHref="/shop"
              />
            ) : (
              <div className="space-y-3">
                {filtered.map((order) => {
                  const firstItem = order.items[0]
                  const count = order.itemsCount ?? order.items.length
                  const title = firstItem?.productName
                    ? `${firstItem.productName}${count > 1 ? ` + ${count - 1} more` : ''}`
                    : `Order ${order.orderNumber || order.id} (${count} ${count === 1 ? 'item' : 'items'})`
                  return (
                    <Link
                      key={order.id}
                      href={`/account/orders/${order.id}`}
                      className="card flex flex-col gap-4 border border-border bg-light-white p-4 transition hover:border-primary sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-button bg-light flex items-center justify-center">
                          {firstItem?.productImage ? (
                            <Image
                              src={firstItem.productImage}
                              alt={firstItem.productName}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="h-7 w-7 text-text-secondary" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-text-primary line-clamp-1">{title}</p>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            Order ID: {order.orderNumber || order.id} · {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <span className="font-bold text-sm text-text-primary">
                          {formatCurrency(order.total)}
                        </span>
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className={`h-2.5 w-2.5 rounded-full ${getStatusDot(order.status)}`} />
                          <span className="capitalize">{order.status.replace(/_/g, ' ')}</span>
                          <ChevronRight className="h-4 w-4 text-text-secondary" />
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
