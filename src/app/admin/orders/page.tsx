'use client'

import { useState } from 'react'
import { Truck, X } from 'lucide-react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { getErrorMessage } from '@/lib/api/config'
import { mapOrder } from '@/lib/api/mappers'
import { formatCurrency } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminAssignDeliveryMutation,
  useAdminListDeliveryPersonnelQuery,
  useAdminListOrdersQuery,
  useAdminListWarehousesQuery,
  useAdminUpdateOrderStatusMutation,
} from '@/redux/api'
import { Order } from '@/types'

const ORDER_STATUS_OPTIONS = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'ready_for_pickup',
  'assigned',
  'picked_up',
  'out_for_delivery',
  'delivered',
  'delivery_failed',
  'rescheduled',
  'cancelled',
  'returned',
]

export default function AdminOrdersPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data, isLoading, isFetching, refetch } = useAdminListOrdersQuery({ limit: 100 }, { skip })
  const { data: deliveryTeam = [] } = useAdminListDeliveryPersonnelQuery(undefined, { skip })
  const { data: warehouses = [] } = useAdminListWarehousesQuery(undefined, { skip })

  const [updateOrderStatus] = useAdminUpdateOrderStatusMutation()
  const [assignDelivery] = useAdminAssignDeliveryMutation()

  const [assignTarget, setAssignTarget] = useState<Order | null>(null)
  const [selectedDriverId, setSelectedDriverId] = useState('')
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('')
  const [assignNotes, setAssignNotes] = useState('')
  const [assigning, setAssigning] = useState(false)

  const rows: Order[] = (data?.items || []).map(mapOrder)

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!assignTarget || !selectedDriverId) {
      toast.error('Select a delivery partner')
      return
    }
    setAssigning(true)
    try {
      await assignDelivery({
        orderId: assignTarget.id,
        delivery_user_id: selectedDriverId,
        pickup_warehouse_id: selectedWarehouseId || undefined,
        notes: assignNotes.trim() || undefined,
      }).unwrap()
      toast.success(`Assigned delivery partner to ${assignTarget.orderNumber || assignTarget.id}`)
      setAssignTarget(null)
      setAssignNotes('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not assign delivery partner'))
    } finally {
      setAssigning(false)
    }
  }

  return (
    <AdminShell title="Order Management">
      <AdminCrudTable<Order>
        title="Orders"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'orderNumber', label: 'Order #', render: (r) => r.orderNumber || r.id },
          { key: 'customer', label: 'Customer', render: (r) => r.shippingAddress?.name || r.userId },
          { key: 'total', label: 'Total', render: (r) => formatCurrency(r.total) },
          { key: 'paymentMethod', label: 'Payment', render: (r) => r.paymentMethod.toUpperCase() },
          {
            key: 'status',
            label: 'Status',
            render: (r) => <span className="badge-primary uppercase">{r.status.replace(/_/g, ' ')}</span>,
          },
        ]}
        rowActions={(row) => (
          <button
            type="button"
            onClick={() => {
              setAssignTarget(row)
              if (deliveryTeam[0]?.id) setSelectedDriverId(String(deliveryTeam[0].id))
              if (warehouses[0]?.id) setSelectedWarehouseId(String(warehouses[0].id))
            }}
            className="rounded p-1.5 text-text-secondary hover:bg-light hover:text-primary"
            title="Assign Delivery Partner"
          >
            <Truck className="h-3.5 w-3.5" />
          </button>
        )}
        editFields={[
          {
            key: 'status',
            label: 'Order Status',
            type: 'select',
            options: ORDER_STATUS_OPTIONS,
            required: true,
          },
          { key: 'tracking_number', label: 'Tracking / AWB Number' },
          { key: 'courier_name', label: 'Courier Name' },
          { key: 'notes', label: 'Status Note' },
        ]}
        getInitialEditValues={(row) => ({
          status: row.status,
          tracking_number: row.trackingNumber || '',
          courier_name: row.courierName || '',
          notes: '',
        })}
        onUpdate={async (row, values) => {
          await updateOrderStatus({
            orderId: row.id,
            status: String(values.status),
            tracking_number: values.tracking_number ? String(values.tracking_number) : undefined,
            courier_name: values.courier_name ? String(values.courier_name) : undefined,
            notes: values.notes ? String(values.notes) : undefined,
          }).unwrap()
        }}
      />

      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4">
          <form
            onSubmit={handleAssignSubmit}
            className="w-full max-w-md rounded-card bg-light-white p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold uppercase">
                Assign Delivery · {assignTarget.orderNumber || assignTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="text-text-secondary hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Delivery Partner</label>
              <select
                required
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                className="input text-xs"
              >
                <option value="">Select delivery partner</option>
                {deliveryTeam.map((d) => (
                  <option key={String(d.id)} value={String(d.id)}>
                    {String(d.name)} ({String(d.employee_id || d.email)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Pickup Warehouse</label>
              <select
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value)}
                className="input text-xs"
              >
                <option value="">Default Hub</option>
                {warehouses.map((w) => (
                  <option key={String(w.id)} value={String(w.id)}>
                    {String(w.name)} ({String(w.city)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Notes</label>
              <input
                value={assignNotes}
                onChange={(e) => setAssignNotes(e.target.value)}
                placeholder="Priority dispatch, fragile parts..."
                className="input text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAssignTarget(null)} className="btn-outline px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button type="submit" disabled={assigning} className="btn-primary px-4 py-1.5 text-xs">
                {assigning ? 'Assigning...' : 'Assign Partner'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  )
}
