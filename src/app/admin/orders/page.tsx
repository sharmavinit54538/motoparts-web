'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'
import { Order } from '@/types'

export default function AdminOrdersPage() {
  return (
    <AdminShell title="Order Management">
      <AdminCrudTable<Order>
        title="Orders"
        resource="orders"
        columns={[
          { key: 'id', label: 'Order ID' },
          { key: 'customer', label: 'Customer', render: (r) => r.shippingAddress?.name || r.userId },
          { key: 'total', label: 'Total', render: (r) => formatCurrency(r.total) },
          { key: 'paymentMethod', label: 'Payment', render: (r) => r.paymentMethod.toUpperCase() },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-primary uppercase">{r.status}</span> },
        ]}
        editFields={[
          {
            key: 'status',
            label: 'Order Status',
            type: 'select',
            options: ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'],
          },
        ]}
      />
    </AdminShell>
  )
}
