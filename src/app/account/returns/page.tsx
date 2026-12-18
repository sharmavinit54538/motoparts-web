'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { fetchReturnsThunk } from '@/redux/slices/ordersSlice'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function ReturnsPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const returns = useAppSelector((s) => s.orders.returns)
  const loading = useAppSelector((s) => s.orders.loading)

  useEffect(() => {
    if (user?.role === 'customer') {
      dispatch(fetchReturnsThunk())
    }
  }, [dispatch, user?.role])

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Account', href: '/account' }, { label: 'Returns & Refunds' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          Returns &amp; Refunds
        </h1>

        {loading ? (
          <div className="rounded-card border border-border bg-light-white p-8 text-center text-sm text-text-secondary">
            Loading return requests...
          </div>
        ) : returns.length === 0 ? (
          <EmptyState
            title="No active return requests"
            description="You can initiate a return within 10 days of delivery from any delivered order details page."
            actionLabel="View My Orders"
            actionHref="/account/orders"
          />
        ) : (
          <div className="space-y-3">
            {returns.map((ret) => (
              <div
                key={ret.id}
                className="card flex flex-col gap-3 border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-primary">
                      {ret.returnNumber || ret.id}
                    </span>
                    <span className="badge-info capitalize">{ret.status.replace(/_/g, ' ')}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-text-primary">{ret.reason}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Order:{' '}
                    <Link href={`/account/orders/${ret.orderId}`} className="text-primary hover:underline">
                      {ret.orderId}
                    </Link>{' '}
                    · {formatDate(ret.createdAt)}
                  </p>
                </div>
                <span className="font-bold text-sm text-text-primary">{formatCurrency(ret.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  )
}
