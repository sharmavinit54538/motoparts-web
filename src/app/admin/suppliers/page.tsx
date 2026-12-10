'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_SUPPLIERS } from '@/data/admin'

export default function AdminSuppliersPage() {
  return (
    <AdminShell title="Supplier Management">
      <AdminCrudTable
        title="Suppliers"
        rows={MOCK_SUPPLIERS}
        onAddLabel="Add Supplier"
        columns={[
          { key: 'name', label: 'Supplier' },
          { key: 'contactPerson', label: 'Contact' },
          { key: 'city', label: 'City' },
          { key: 'leadTimeDays', label: 'Lead Time', render: (r) => `${r.leadTimeDays} days` },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
