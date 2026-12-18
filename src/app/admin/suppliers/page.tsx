'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
interface SupplierRow {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  city: string
  leadTimeDays: number
  status: string
}

export default function AdminSuppliersPage() {
  return (
    <AdminShell title="Supplier Management">
      <AdminCrudTable<SupplierRow>
        title="Suppliers"
        resource="suppliers"
        onAddLabel="Add Supplier"
        columns={[
          { key: 'name', label: 'Supplier' },
          { key: 'contactPerson', label: 'Contact' },
          { key: 'city', label: 'City' },
          { key: 'leadTimeDays', label: 'Lead Time', render: (r) => `${r.leadTimeDays} days` },
          { key: 'status', label: 'Status' },
        ]}
        createFields={[
          { key: 'name', label: 'Supplier Name', required: true },
          { key: 'contactPerson', label: 'Contact Person', required: true },
          { key: 'email', label: 'Email', required: true },
          { key: 'phone', label: 'Phone', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'leadTimeDays', label: 'Lead Time (Days)', type: 'number', defaultValue: 3 },
          { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'], defaultValue: 'active' },
        ]}
        editFields={[
          { key: 'name', label: 'Supplier Name', required: true },
          { key: 'contactPerson', label: 'Contact Person', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'leadTimeDays', label: 'Lead Time (Days)', type: 'number', required: true },
          { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive'] },
        ]}
      />
    </AdminShell>
  )
}
