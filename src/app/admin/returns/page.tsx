'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'

interface AdminReturnRow {
  id: string
  orderId: string
  customer: string
  amount: number
  reason: string
  status: string
}

export default function AdminReturnsPage() {
  return (
    <AdminShell title="Returns & Refunds">
      <AdminCrudTable<AdminReturnRow>
        title="Returns"
        resource="returns"
        columns={[
          { key: 'id', label: 'Return ID' },
          { key: 'orderId', label: 'Order ID' },
          { key: 'customer', label: 'Customer' },
          { key: 'amount', label: 'Refund', render: (r) => formatCurrency(r.amount) },
          { key: 'reason', label: 'Reason' },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-info capitalize">{r.status}</span> },
        ]}
        editFields={[
          {
            key: 'status',
            label: 'Return Status',
            type: 'select',
            options: ['requested', 'approved', 'rejected', 'refunded'],
          },
        ]}
      />
    </AdminShell>
  )
}
