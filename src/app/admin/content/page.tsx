'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface ContentRow {
  id: string
  title: string
  slug: string
  updated: string
}

export default function AdminContentPage() {
  return (
    <AdminShell title="Content Management">
      <AdminCrudTable<ContentRow>
        title="CMS Pages"
        resource="content"
        onAddLabel="New Page"
        columns={[
          { key: 'title', label: 'Page Title' },
          { key: 'slug', label: 'Route' },
          { key: 'updated', label: 'Last Updated' },
        ]}
        createFields={[
          { key: 'title', label: 'Page Title', required: true },
          { key: 'slug', label: 'Route Path', required: true },
        ]}
        editFields={[
          { key: 'title', label: 'Page Title', required: true },
          { key: 'slug', label: 'Route Path', required: true },
        ]}
      />
    </AdminShell>
  )
}
