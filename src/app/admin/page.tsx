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
import { SALES_ANALYTICS, MOCK_ORDERS } from '@/data/admin'
import { PRODUCTS } from '@/data/products'
import { formatCurrency } from '@/lib/utils'

const KPIS = [
  { label: 'Total Revenue', value: '₹36,20,000', delta: '+14.2%' },
  { label: 'Total Orders', value: '1,258', delta: '+9.8%' },
  { label: 'Total Customers', value: '842', delta: '+11.4%' },
  { label: 'Total Products', value: String(PRODUCTS.length), delta: '+4' },
  { label: 'Pending Orders', value: '18', delta: '-3' },
  { label: 'Low Stock Products', value: '7', delta: 'Action' },
  { label: 'Out of Stock', value: '3', delta: 'Restock' },
  { label: 'Returns', value: '12', delta: '1.1%' },
  { label: 'Avg Order Value', value: '₹2,877', delta: '+5.1%' },
  { label: 'Conversion Rate', value: '3.84%', delta: '+0.4%' },
]

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <AdminShell title="Dashboard Overview">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {KPIS.map((k) => (
          <div key={k.label} className="rounded-card border border-border bg-light-white p-4 shadow-card">
            <p className="text-xs font-medium text-text-secondary">{k.label}</p>
            <p className="mt-1 font-heading text-2xl font-bold text-text-primary">{k.value}</p>
            <span className="mt-1 inline-block text-[11px] font-semibold text-primary">{k.delta}</span>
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
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SALES_ANALYTICS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#FF671F" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded bg-light" />
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-card border border-border bg-light-white p-5 shadow-card">
          <h2 className="mb-4 font-heading text-lg font-bold uppercase text-text-primary">
            Recent Orders
          </h2>
          <div className="divide-y divide-border text-xs">
            {MOCK_ORDERS.slice(0, 6).map((o) => (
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
        </div>
      </div>
    </AdminShell>
  )
}
