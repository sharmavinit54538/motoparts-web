'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_CUSTOMERS } from '@/data/admin'
import { formatCurrency } from '@/lib/utils'

export default function AdminCustomersPage() {
  return (
    <AdminShell title="Customer Management">
      <AdminCrudTable
        title="Customers"
        rows={MOCK_CUSTOMERS}
        onAddLabel="Add Customer"
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'city', label: 'City' },
          { key: 'ordersCount', label: 'Orders' },
          { key: 'totalSpent', label: 'Total Spent', render: (r) => formatCurrency(r.totalSpent) },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
