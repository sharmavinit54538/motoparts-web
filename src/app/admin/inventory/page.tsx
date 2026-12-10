'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { PRODUCTS } from '@/data/products'

export default function AdminInventoryPage() {
  const rows = PRODUCTS.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    stock: p.stock,
    status: p.stock === 0 ? 'Out of Stock' : p.stock < 10 ? 'Low Stock' : 'Healthy',
  }))
  return (
    <AdminShell title="Inventory Management">
      <AdminCrudTable
        title="Inventory"
        rows={rows}
        onAddLabel="Adjust Stock"
        columns={[
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product' },
          { key: 'stock', label: 'Available' },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
