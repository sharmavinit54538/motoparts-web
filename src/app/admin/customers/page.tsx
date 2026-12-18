'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'

interface CustomerRow {
  id: string
  name: string
  email: string
  phone: string
  ordersCount: number
  totalSpent: number
  status: string
}

export default function AdminCustomersPage() {
  return (
    <AdminShell title="Customer Management">
      <AdminCrudTable<CustomerRow>
        title="Customers"
        resource="customers"
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' },
          { key: 'ordersCount', label: 'Orders' },
          { key: 'totalSpent', label: 'Total Spent', render: (r) => formatCurrency(r.totalSpent) },
          { key: 'status', label: 'Status' },
        ]}
        editFields={[
          { key: 'status', label: 'Account Status', type: 'select', options: ['active', 'suspended'] },
        ]}
      />
    </AdminShell>
  )
}
