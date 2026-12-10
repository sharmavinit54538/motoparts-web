'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { PRODUCTS } from '@/data/products'

export default function AdminCompatibilityPage() {
  const rows = PRODUCTS.slice(0, 20).map((p) => ({
    id: p.id,
    sku: p.sku,
    part: p.name,
    bike: p.compatibleBikes[0] ? `${p.compatibleBikes[0].brandName} ${p.compatibleBikes[0].modelName}` : 'Universal',
    status: p.compatibleBikes[0]?.compatibility || 'confirmed',
  }))
  return (
    <AdminShell title="Parts Compatibility">
      <AdminCrudTable
        title="Compatibility"
        rows={rows}
        onAddLabel="Map Fitment"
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
