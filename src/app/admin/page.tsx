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
import { useAppSelector } from '@/redux/hooks'
import { useAdminDashboardQuery, useAdminReportSalesQuery } from '@/redux/api'
import { formatCurrency } from '@/lib/utils'

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false)
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data: dashboard } = useAdminDashboardQuery(undefined, { skip })
  const { data: salesData = [] } = useAdminReportSalesQuery(undefined, { skip })

  useEffect(() => {
    setMounted(true)
  }, [])

  const kpis = dashboard?.kpis
  const cards = [
    { label: 'Total Revenue', value: kpis ? formatCurrency(kpis.total_revenue) : '—' },
    { label: "Today's Revenue", value: kpis ? formatCurrency(kpis.today_revenue) : '—' },
    { label: 'Total Orders', value: kpis ? String(kpis.total_orders) : '—' },
    { label: 'Pending Orders', value: kpis ? String(kpis.pending_orders) : '—' },
    { label: 'Delivered Orders', value: kpis ? String(kpis.delivered_orders) : '—' },
    { label: 'Customers', value: kpis ? String(kpis.total_customers) : '—' },
    { label: 'Low Stock Alerts', value: kpis ? String(kpis.low_stock_products) : '—' },
    { label: 'Pending Returns', value: kpis ? String(kpis.pending_returns) : '—' },
  ]

  const recentOrders = dashboard?.recent_orders || []

  return (
    <AdminShell title="Dashboard Overview">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
              salesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#FF671F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded border border-dashed border-border text-xs text-text-secondary">
                  Revenue analytics will populate as orders are placed.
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
          {recentOrders.length === 0 ? (
            <p className="py-12 text-center text-xs text-text-secondary">
              No customer orders have been placed yet.
            </p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-text-primary">{o.order_number || o.id}</p>
                    <p className="text-text-secondary">{o.shipping_address?.name || o.order_number || o.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-text-primary">{formatCurrency(o.total)}</p>
                    <span className="text-[11px] uppercase text-primary">{o.status.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {dashboard?.low_stock_alerts && dashboard.low_stock_alerts.length > 0 && (
        <div className="mt-6 rounded-card border border-border bg-light-white p-5 shadow-card">
          <h2 className="mb-3 font-heading text-lg font-bold uppercase text-text-primary">
            Low Stock Alerts
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {dashboard.low_stock_alerts.map((item) => (
              <div key={item.product_id} className="flex items-center justify-between rounded-button border border-border p-3">
                <div>
                  <p className="font-semibold text-text-primary line-clamp-1">{item.name}</p>
                  <p className="text-text-secondary font-mono">{item.sku}</p>
                </div>
                <span className="font-bold text-error">{item.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminShell>
  )
}
