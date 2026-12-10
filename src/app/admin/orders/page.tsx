'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_ORDERS } from '@/data/admin'
import { formatCurrency } from '@/lib/utils'

export default function AdminOrdersPage() {
  return (
    <AdminShell title="Order Management">
      <AdminCrudTable
        title="Orders"
        rows={MOCK_ORDERS}
        onAddLabel="Create Order"
        columns={[
          { key: 'id', label: 'Order ID' },
          { key: 'customer', label: 'Customer', render: (r) => r.shippingAddress.name },
          { key: 'total', label: 'Total', render: (r) => formatCurrency(r.total) },
          { key: 'paymentMethod', label: 'Payment', render: (r) => r.paymentMethod.toUpperCase() },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-primary uppercase">{r.status}</span> },
        ]}
      />
    </AdminShell>
  )
}
