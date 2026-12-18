'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { Brand } from '@/types'

export default function AdminBrandsPage() {
  return (
    <AdminShell title="Brand Management">
      <AdminCrudTable<Brand>
        title="Brands"
        resource="brands"
        onAddLabel="Add Brand"
        columns={[
          { key: 'name', label: 'Brand Name' },
          { key: 'isOEM', label: 'Type', render: (r) => (r.isOEM ? 'OEM' : 'Aftermarket') },
          { key: 'productCount', label: 'Products' },
        ]}
        createFields={[
          { key: 'name', label: 'Brand Name', required: true },
          { key: 'description', label: 'Description' },
          { key: 'isOEM', label: 'OEM Manufacturer', type: 'checkbox', defaultValue: false },
        ]}
        editFields={[
          { key: 'name', label: 'Brand Name', required: true },
          { key: 'isOEM', label: 'OEM Manufacturer', type: 'checkbox' },
        ]}
      />
    </AdminShell>
  )
}
