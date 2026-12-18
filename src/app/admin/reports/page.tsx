'use client'

import { useState, useEffect } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'

export default function AdminReportsPage() {
  const [analytics, setAnalytics] = useState<Array<{ month: string; revenue: number; orders: number }>>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetch('/api/admin/overview', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (Array.isArray(json?.analytics)) setAnalytics(json.analytics)
      })
  }, [])

  return (
    <AdminShell title="Reports & Analytics">
      <div className="rounded-card border border-border bg-light-white p-6 shadow-card">
        <h2 className="mb-4 font-heading text-lg font-bold uppercase">Order Volume Trend</h2>
        <div className="h-80 w-full">
          {mounted ? (
            analytics.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics}>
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
    </AdminShell>
  )
}
