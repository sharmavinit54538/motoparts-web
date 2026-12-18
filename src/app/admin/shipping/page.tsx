'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface ShippingRow {
  id: string
  awb: string
  city: string
  courier: string
  status: string
}

export default function AdminShippingPage() {
  return (
    <AdminShell title="Shipping Management">
      <AdminCrudTable<ShippingRow>
        title="Shipments"
        resource="shipping"
        columns={[
          { key: 'id', label: 'Order ID' },
          { key: 'awb', label: 'AWB Number' },
          { key: 'courier', label: 'Courier' },
          { key: 'city', label: 'Destination' },
          { key: 'status', label: 'Status' },
        ]}
        editFields={[
          {
            key: 'status',
            label: 'Shipment Status',
            type: 'select',
            options: ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'],
          },
        ]}
      />
    </AdminShell>
  )
}
