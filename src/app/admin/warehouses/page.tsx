'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
interface WarehouseRow {
  id: string
  code: string
  name: string
  city: string
  state: string
  totalSkus: number
  capacityPercent: number
  manager: string
}

export default function AdminWarehousesPage() {
  return (
    <AdminShell title="Warehouse Management">
      <AdminCrudTable<WarehouseRow>
        title="Warehouses"
        resource="warehouses"
        onAddLabel="Add Warehouse"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Warehouse' },
          { key: 'city', label: 'City' },
          { key: 'totalSkus', label: 'SKUs' },
          { key: 'capacityPercent', label: 'Capacity', render: (r) => `${r.capacityPercent}%` },
        ]}
        createFields={[
          { key: 'code', label: 'Hub Code', required: true },
          { key: 'name', label: 'Warehouse Name', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'state', label: 'State', required: true },
          { key: 'totalSkus', label: 'Total SKUs', type: 'number', defaultValue: 0 },
          { key: 'capacityPercent', label: 'Capacity %', type: 'number', defaultValue: 50 },
          { key: 'manager', label: 'Manager Name' },
        ]}
        editFields={[
          { key: 'name', label: 'Warehouse Name', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'capacityPercent', label: 'Capacity %', type: 'number', required: true },
        ]}
      />
    </AdminShell>
  )
}
