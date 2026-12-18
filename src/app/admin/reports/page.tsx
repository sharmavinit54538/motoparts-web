'use client'

import { useState, useEffect } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminReportCustomersQuery,
  useAdminReportDeliveryPerformanceQuery,
  useAdminReportFinancialQuery,
  useAdminReportInventoryQuery,
  useAdminReportOrdersQuery,
  useAdminReportProductsQuery,
  useAdminReportSalesQuery,
} from '@/redux/api'
import { formatCurrency } from '@/lib/utils'

export default function AdminReportsPage() {
  const [mounted, setMounted] = useState(false)
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data: salesData = [] } = useAdminReportSalesQuery(undefined, { skip })
  const { data: ordersReport = [] } = useAdminReportOrdersQuery(undefined, { skip })
  const { data: financial } = useAdminReportFinancialQuery(undefined, { skip })
  const { data: inventory } = useAdminReportInventoryQuery(undefined, { skip })
  const { data: topProducts = [] } = useAdminReportProductsQuery(undefined, { skip })
  const { data: topCustomers = [] } = useAdminReportCustomersQuery(undefined, { skip })
  const { data: deliveryPerf = [] } = useAdminReportDeliveryPerformanceQuery(undefined, { skip })

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <AdminShell title="Reports & Analytics">
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs text-text-secondary">Gross Revenue</p>
            <p className="mt-1 font-heading text-xl font-bold">
              {financial ? formatCurrency(Number(financial.gross_revenue ?? 0)) : '—'}
            </p>
          </div>
          <div className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs text-text-secondary">COD Collected</p>
            <p className="mt-1 font-heading text-xl font-bold">
              {financial ? formatCurrency(Number(financial.cod_collected ?? 0)) : '—'}
            </p>
          </div>
          <div className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs text-text-secondary">Total Inventory SKUs</p>
            <p className="mt-1 font-heading text-xl font-bold">
              {inventory ? String(inventory.total_skus ?? 0) : '—'}
            </p>
          </div>
          <div className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs text-text-secondary">Available Stock Units</p>
            <p className="mt-1 font-heading text-xl font-bold">
              {inventory ? String(inventory.total_available ?? 0) : '—'}
            </p>
          </div>
        </div>

        <div className="rounded-card border border-border bg-light-white p-6 shadow-card">
          <h2 className="mb-4 font-heading text-lg font-bold uppercase">Order Volume Trend</h2>
          <div className="h-72 w-full">
            {mounted ? (
              salesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="orders" stroke="#FF671F" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded border border-dashed border-border text-xs text-text-secondary">
                  Order trend data will appear after orders are placed.
                </div>
              )
            ) : (
              <div className="h-full w-full animate-pulse rounded bg-light" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
            <h2 className="mb-3 font-heading text-lg font-bold uppercase">Orders by Status</h2>
            {ordersReport.length === 0 ? (
              <p className="text-xs text-text-secondary">No order status data yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {ordersReport.map((row) => (
                  <div key={row.status} className="flex justify-between py-2">
                    <span className="uppercase font-semibold">{row.status.replace(/_/g, ' ')}</span>
                    <span>
                      {row.count} orders · {formatCurrency(row.total_amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
            <h2 className="mb-3 font-heading text-lg font-bold uppercase">Top Products</h2>
            {topProducts.length === 0 ? (
              <p className="text-xs text-text-secondary">No product sales recorded yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {topProducts.slice(0, 8).map((p, idx) => (
                  <div key={String(p.id || idx)} className="flex justify-between py-2">
                    <span className="font-medium line-clamp-1">{String(p.name || p.sku || 'Product')}</span>
                    <span className="font-bold">{formatCurrency(Number(p.revenue ?? 0))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
            <h2 className="mb-3 font-heading text-lg font-bold uppercase">Top Customers</h2>
            {topCustomers.length === 0 ? (
              <p className="text-xs text-text-secondary">No customer analytics yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {topCustomers.slice(0, 8).map((c, idx) => (
                  <div key={String(c.id || idx)} className="flex justify-between py-2">
                    <span>{String(c.name || c.email || 'Customer')}</span>
                    <span className="font-bold">{formatCurrency(Number(c.total_spent ?? 0))}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
            <h2 className="mb-3 font-heading text-lg font-bold uppercase">Delivery Partner Performance</h2>
            {deliveryPerf.length === 0 ? (
              <p className="text-xs text-text-secondary">No delivery partner records yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {deliveryPerf.map((d, idx) => (
                  <div key={String(d.employee_id || idx)} className="flex justify-between py-2">
                    <span>
                      {String(d.name)} ({String(d.employee_id)})
                    </span>
                    <span>
                      {String(d.successful_deliveries ?? 0)}/{String(d.total_deliveries ?? 0)} delivered · ★{' '}
                      {String(d.rating ?? 5)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
