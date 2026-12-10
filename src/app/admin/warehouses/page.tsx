'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_WAREHOUSES } from '@/data/admin'

export default function AdminWarehousesPage() {
  return (
    <AdminShell title="Warehouse Management">
      <AdminCrudTable
        title="Warehouses"
        rows={MOCK_WAREHOUSES}
        onAddLabel="Add Warehouse"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Warehouse' },
          { key: 'city', label: 'City' },
          { key: 'totalSkus', label: 'SKUs' },
          { key: 'capacityPercent', label: 'Capacity', render: (r) => `${r.capacityPercent}%` },
        ]}
      />
    </AdminShell>
  )
}
