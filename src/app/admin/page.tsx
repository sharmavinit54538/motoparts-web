'use client'

import { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'
import { formatCurrency } from '@/lib/utils'
import { Order } from '@/types'

interface OverviewData {
  kpis: {
    totalRevenue: number
    totalOrders: number
    totalCustomers: number
    totalProducts: number
    pendingOrders: number
    lowStock: number
    outOfStock: number
    returnsCount: number
    avgOrderValue: number
    reviewsCount: number
  }
  analytics: Array<{ month: string; revenue: number; orders: number }>
  recentOrders: Order[]
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetch('/api/admin/overview', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.kpis) setData(json)
      })
  }, [])

  const kpis = data?.kpis
  const cards = [
    { label: 'Total Revenue', value: kpis ? formatCurrency(kpis.totalRevenue) : '—' },
    { label: 'Total Orders', value: kpis ? String(kpis.totalOrders) : '—' },
    { label: 'Customers', value: kpis ? String(kpis.totalCustomers) : '—' },
    { label: 'Catalog Parts', value: kpis ? String(kpis.totalProducts) : '—' },
    { label: 'Pending Orders', value: kpis ? String(kpis.pendingOrders) : '—' },
    { label: 'Low Stock (<10)', value: kpis ? String(kpis.lowStock) : '—' },
    { label: 'Out of Stock', value: kpis ? String(kpis.outOfStock) : '—' },
    { label: 'Returns', value: kpis ? String(kpis.returnsCount) : '—' },
    { label: 'Avg Order Value', value: kpis ? formatCurrency(kpis.avgOrderValue) : '—' },
    { label: 'Verified Reviews', value: kpis ? String(kpis.reviewsCount) : '—' },
  ]

  return (
    <AdminShell title="Dashboard Overview">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((k) => (
          <div key={k.label} className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs font-medium text-text-secondary">{k.label}</p>
            <p className="mt-1 font-heading text-2xl font-bold text-text-primary">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-card border border-border bg-light-white p-5 shadow-card">
          <h2 className="mb-4 font-heading text-lg font-bold uppercase text-text-primary">
            Monthly Revenue (INR)
          </h2>
          <div className="h-72 w-full">
            {mounted ? (
              data && data.analytics.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#FF671F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded border border-dashed border-border text-xs text-text-secondary">
                  Revenue analytics will populate as real orders are placed.
                </div>
              )
            ) : (
              <div className="h-full w-full animate-pulse rounded bg-light" />
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-card border border-border bg-light-white p-5 shadow-card">
          <h2 className="mb-4 font-heading text-lg font-bold uppercase text-text-primary">
            Recent Orders
          </h2>
          {!data || data.recentOrders.length === 0 ? (
            <p className="py-12 text-center text-xs text-text-secondary">
              No customer orders have been placed yet.
            </p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {data.recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-text-primary">{o.id}</p>
                    <p className="text-text-secondary">{o.shippingAddress.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-text-primary">{formatCurrency(o.total)}</p>
                    <span className="text-[11px] uppercase text-primary">{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
