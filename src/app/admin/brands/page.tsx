'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { PART_BRANDS } from '@/data/brands'

export default function AdminBrandsPage() {
  return (
    <AdminShell title="Brand Management">
      <AdminCrudTable
        title="Brands"
        rows={PART_BRANDS}
        onAddLabel="Add Brand"
        columns={[
          { key: 'name', label: 'Brand Name' },
          { key: 'isOEM', label: 'Type', render: (r) => (r.isOEM ? 'OEM' : 'Aftermarket') },
          { key: 'productCount', label: 'Products' },
        ]}
      />
    </AdminShell>
  )
}
