'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface InventoryRow {
  id: string
  sku: string
  name: string
  stock: number
  status: string
}

export default function AdminInventoryPage() {
  return (
    <AdminShell title="Inventory Management">
      <AdminCrudTable<InventoryRow>
        title="Inventory"
        resource="inventory"
        columns={[
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product' },
          { key: 'stock', label: 'Available' },
          { key: 'status', label: 'Status' },
        ]}
        editFields={[{ key: 'stock', label: 'Available Stock', type: 'number', required: true }]}
      />
    </AdminShell>
  )
}
