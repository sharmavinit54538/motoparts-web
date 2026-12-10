'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_ORDERS } from '@/data/admin'

export default function AdminShippingPage() {
  const rows = MOCK_ORDERS.slice(0, 15).map((o) => ({
    id: o.id,
    awb: o.trackingNumber || 'PENDING',
    city: o.shippingAddress.city,
    courier: 'BlueDart Air',
    status: o.status,
  }))
  return (
    <AdminShell title="Shipping Management">
      <AdminCrudTable
        title="Shipments"
        rows={rows}
        onAddLabel="Create Shipment"
        columns={[
          { key: 'id', label: 'Order ID' },
          { key: 'awb', label: 'AWB Number' },
          { key: 'courier', label: 'Courier' },
          { key: 'city', label: 'Destination' },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
