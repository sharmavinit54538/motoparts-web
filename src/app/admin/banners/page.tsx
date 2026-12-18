'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface BannerRow {
  id: string
  title: string
  placement: string
  status: string
}

export default function AdminBannersPage() {
  return (
    <AdminShell title="Homepage Banner Management">
      <AdminCrudTable<BannerRow>
        title="Banners"
        resource="banners"
        onAddLabel="Add Banner"
        columns={[
          { key: 'title', label: 'Banner Title' },
          { key: 'placement', label: 'Placement' },
          { key: 'status', label: 'Status' },
        ]}
        createFields={[
          { key: 'title', label: 'Banner Title', required: true },
          { key: 'placement', label: 'Placement', required: true, defaultValue: 'Homepage Hero' },
          { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Scheduled', 'Paused'], defaultValue: 'Active' },
        ]}
        editFields={[
          { key: 'title', label: 'Banner Title', required: true },
          { key: 'placement', label: 'Placement', required: true },
          { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Scheduled', 'Paused'] },
        ]}
      />
    </AdminShell>
  )
}
