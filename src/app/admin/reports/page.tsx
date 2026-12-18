'use client'
import { useState, useEffect } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'
import { SALES_ANALYTICS } from '@/data/admin'

export default function AdminReportsPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <AdminShell title="Reports & Analytics">
      <div className="rounded-card border border-border bg-light-white p-6 shadow-card">
        <h2 className="mb-4 font-heading text-lg font-bold uppercase">Order Volume Trend</h2>
        <div className="h-80 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={SALES_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#FF671F" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded bg-light" />
          )}
        </div>
      </div>
    </AdminShell>
  )
}
