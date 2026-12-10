'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

const PAGES = [
  { id: 'pg-1', title: 'About MOTOPARTS', slug: '/about', updated: '2026-11-10' },
  { id: 'pg-2', title: 'Shipping & Returns Policy', slug: '/support', updated: '2026-11-18' },
  { id: 'pg-3', title: 'Contact Us', slug: '/contact', updated: '2026-12-01' },
]

export default function AdminContentPage() {
  return (
    <AdminShell title="Content Management">
      <AdminCrudTable
        title="CMS Pages"
        rows={PAGES}
        onAddLabel="New Page"
        columns={[
          { key: 'title', label: 'Page Title' },
          { key: 'slug', label: 'Route' },
          { key: 'updated', label: 'Last Updated' },
        ]}
      />
    </AdminShell>
  )
}
