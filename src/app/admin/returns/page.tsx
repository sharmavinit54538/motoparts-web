'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_ORDERS } from '@/data/admin'
import { formatCurrency } from '@/lib/utils'

export default function AdminReturnsPage() {
  const rows = MOCK_ORDERS.filter((o) => o.status === 'returned' || o.status === 'cancelled').map((o) => ({
    id: `RET-${o.id}`,
    orderId: o.id,
    customer: o.shippingAddress.name,
    amount: formatCurrency(o.total),
    reason: 'Fitment mismatch / Rider request',
  }))
  return (
    <AdminShell title="Returns & Refunds">
      <AdminCrudTable
        title="Returns"
        rows={rows}
        onAddLabel="Log Return"
        columns={[
          { key: 'id', label: 'Return ID' },
          { key: 'orderId', label: 'Order ID' },
          { key: 'customer', label: 'Customer' },
          { key: 'amount', label: 'Refund' },
          { key: 'reason', label: 'Reason' },
        ]}
      />
    </AdminShell>
  )
}
