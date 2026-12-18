'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateDeliveryPersonMutation,
  useAdminListDeliveryPersonnelQuery,
  useAdminUpdateDeliveryPersonMutation,
  useAdminUpdateDeliveryStatusMutation,
} from '@/redux/api'

interface DeliveryPersonRow {
  id: string
  employee_id: string
  name: string
  email: string
  phone: string
  vehicle_type: string
  vehicle_number: string
  status: string
  total_deliveries: number
  successful_deliveries: number
  rating: number
}

export default function AdminDeliveryPersonnelPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListDeliveryPersonnelQuery(undefined, { skip })
  const [createPerson] = useAdminCreateDeliveryPersonMutation()
  const [updatePerson] = useAdminUpdateDeliveryPersonMutation()
  const [updateStatus] = useAdminUpdateDeliveryStatusMutation()

  const rows: DeliveryPersonRow[] = data.map((d) => ({
    id: String(d.id),
    employee_id: String(d.employee_id || ''),
    name: String(d.name || ''),
    email: String(d.email || ''),
    phone: String(d.phone || ''),
    vehicle_type: String(d.vehicle_type || 'motorcycle'),
    vehicle_number: String(d.vehicle_number || ''),
    status: String(d.status || 'active'),
    total_deliveries: Number(d.total_deliveries ?? 0),
    successful_deliveries: Number(d.successful_deliveries ?? 0),
    rating: Number(d.rating ?? 5),
  }))

  return (
    <AdminShell title="Delivery Partners">
      <AdminCrudTable<DeliveryPersonRow>
        title="Delivery Team"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Delivery Partner"
        columns={[
          { key: 'employee_id', label: 'Emp ID' },
          { key: 'name', label: 'Name' },
          { key: 'phone', label: 'Phone' },
          { key: 'vehicle_number', label: 'Vehicle' },
          {
            key: 'total_deliveries',
            label: 'Deliveries',
            render: (r) => `${r.successful_deliveries}/${r.total_deliveries} (★ ${r.rating})`,
          },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-info capitalize">{r.status}</span> },
        ]}
        createFields={[
          { key: 'name', label: 'Full Name', required: true },
          { key: 'email', label: 'Email Address', required: true },
          { key: 'password', label: 'Password (min 8 chars)', type: 'password', required: true },
          { key: 'employee_id', label: 'Employee ID', required: true, defaultValue: 'DEL-002' },
          { key: 'phone', label: 'Phone Number (10+ digits)', required: true },
          { key: 'vehicle_type', label: 'Vehicle Type', type: 'select', options: ['motorcycle', 'scooter', 'van'], defaultValue: 'motorcycle' },
          { key: 'vehicle_number', label: 'Vehicle Registration No.' },
        ]}
        editFields={[
          { key: 'name', label: 'Name', required: true },
          { key: 'phone', label: 'Phone', required: true },
          { key: 'vehicle_number', label: 'Vehicle Registration No.' },
          { key: 'status', label: 'Account Status', type: 'select', options: ['active', 'inactive', 'blocked'] },
        ]}
        onCreate={async (values) => {
          await createPerson({
            name: String(values.name),
            email: String(values.email),
            password: String(values.password),
            employee_id: String(values.employee_id),
            phone: String(values.phone),
            vehicle_type: String(values.vehicle_type || 'motorcycle'),
            vehicle_number: values.vehicle_number ? String(values.vehicle_number) : undefined,
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updatePerson({
            personId: row.id,
            data: {
              name: String(values.name),
              phone: String(values.phone),
              vehicle_number: values.vehicle_number ? String(values.vehicle_number) : undefined,
            },
          }).unwrap()
          if (values.status && values.status !== row.status) {
            await updateStatus({ personId: row.id, status: String(values.status) }).unwrap()
          }
        }}
      />
    </AdminShell>
  )
}
