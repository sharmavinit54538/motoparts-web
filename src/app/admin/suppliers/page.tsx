'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateSupplierMutation,
  useAdminListSuppliersQuery,
} from '@/redux/api'

interface SupplierRow {
  id: string
  name: string
  contact_person: string
  email: string
  phone: string
  city: string
  lead_time_days: number
  status: string
}

export default function AdminSuppliersPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListSuppliersQuery(undefined, { skip })
  const [createSupplier] = useAdminCreateSupplierMutation()

  const rows: SupplierRow[] = data.map((s) => ({
    id: String(s.id),
    name: String(s.name || ''),
    contact_person: String(s.contact_person || ''),
    email: String(s.email || ''),
    phone: String(s.phone || ''),
    city: String(s.city || ''),
    lead_time_days: Number(s.lead_time_days ?? 7),
    status: String(s.status || 'active'),
  }))

  return (
    <AdminShell title="Supplier Management">
      <AdminCrudTable<SupplierRow>
        title="Suppliers"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Supplier"
        columns={[
          { key: 'name', label: 'Supplier' },
          { key: 'contact_person', label: 'Contact' },
          { key: 'city', label: 'City' },
          { key: 'lead_time_days', label: 'Lead Time', render: (r) => `${r.lead_time_days} days` },
          { key: 'status', label: 'Status' },
        ]}
        createFields={[
          { key: 'name', label: 'Supplier Name', required: true },
          { key: 'contact_person', label: 'Contact Person', required: true },
          { key: 'email', label: 'Email', required: true },
          { key: 'phone', label: 'Phone', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'lead_time_days', label: 'Lead Time (Days)', type: 'number', defaultValue: 3 },
          { key: 'is_active', label: 'Active', type: 'checkbox', defaultValue: true },
        ]}
        onCreate={async (values) => {
          await createSupplier({
            name: String(values.name),
            contact_person: String(values.contact_person),
            email: String(values.email),
            phone: String(values.phone),
            city: String(values.city),
            lead_time_days: Number(values.lead_time_days || 3),
            is_active: Boolean(values.is_active),
          }).unwrap()
        }}
      />
    </AdminShell>
  )
}
