'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminListCustomersQuery,
  useAdminUpdateCustomerStatusMutation,
} from '@/redux/api'

interface CustomerRow {
  id: string
  name: string
  email: string
  phone: string
  orders_count: number
  total_spent: number
  status: string
}

export default function AdminCustomersPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data, isLoading, isFetching, refetch } = useAdminListCustomersQuery({ limit: 100 }, { skip })
  const [updateCustomerStatus] = useAdminUpdateCustomerStatusMutation()

  const rows: CustomerRow[] = (data?.items || []).map((c) => ({
    id: String(c.id),
    name: String(c.name || 'Rider'),
    email: String(c.email || ''),
    phone: String(c.phone || '—'),
    orders_count: Number(c.orders_count ?? 0),
    total_spent: Number(c.total_spent ?? 0),
    status: String(c.status || 'active'),
  }))

  return (
    <AdminShell title="Customer Management">
      <AdminCrudTable<CustomerRow>
        title="Customers"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' },
          { key: 'orders_count', label: 'Orders' },
          { key: 'total_spent', label: 'Total Spent', render: (r) => formatCurrency(r.total_spent) },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-info capitalize">{r.status}</span> },
        ]}
        editFields={[
          {
            key: 'status',
            label: 'Account Status',
            type: 'select',
            options: ['active', 'inactive', 'blocked', 'pending_verification'],
          },
        ]}
        onUpdate={async (row, values) => {
          await updateCustomerStatus({
            customerId: row.id,
            status: String(values.status),
          }).unwrap()
        }}
      />
    </AdminShell>
  )
}
