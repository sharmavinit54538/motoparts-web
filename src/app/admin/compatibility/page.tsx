'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface CompatibilityRow {
  id: string
  sku: string
  part: string
  bike: string
  status: string
}

export default function AdminCompatibilityPage() {
  return (
    <AdminShell title="Parts Compatibility">
      <AdminCrudTable<CompatibilityRow>
        title="Compatibility"
        resource="compatibility"
        columns={[
          { key: 'sku', label: 'SKU' },
          { key: 'part', label: 'Part' },
          { key: 'bike', label: 'Compatible Bike' },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
