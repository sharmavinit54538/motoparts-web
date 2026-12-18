'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateWarehouseMutation,
  useAdminListWarehousesQuery,
} from '@/redux/api'

interface WarehouseRow {
  id: string
  code: string
  name: string
  city: string
  state: string
  total_skus: number
  capacity_percent: number
  manager_name: string
}

export default function AdminWarehousesPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListWarehousesQuery(undefined, { skip })
  const [createWarehouse] = useAdminCreateWarehouseMutation()

  const rows: WarehouseRow[] = data.map((w) => ({
    id: String(w.id),
    code: String(w.code || ''),
    name: String(w.name || ''),
    city: String(w.city || ''),
    state: String(w.state || ''),
    total_skus: Number(w.total_skus ?? 0),
    capacity_percent: Number(w.capacity_percent ?? 0),
    manager_name: String(w.manager_name || ''),
  }))

  return (
    <AdminShell title="Warehouse Management">
      <AdminCrudTable<WarehouseRow>
        title="Warehouses"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Warehouse"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Warehouse' },
          { key: 'city', label: 'City' },
          { key: 'total_skus', label: 'SKUs' },
          { key: 'capacity_percent', label: 'Capacity', render: (r) => `${r.capacity_percent}%` },
        ]}
        createFields={[
          { key: 'code', label: 'Hub Code', required: true },
          { key: 'name', label: 'Warehouse Name', required: true },
          { key: 'address_line_1', label: 'Street Address', required: true },
          { key: 'city', label: 'City', required: true },
          { key: 'state', label: 'State', required: true },
          { key: 'pincode', label: '6-digit PIN Code', required: true },
          { key: 'total_skus', label: 'Total SKUs', type: 'number', defaultValue: 0 },
          { key: 'capacity_percent', label: 'Capacity %', type: 'number', defaultValue: 50 },
          { key: 'manager_name', label: 'Manager Name' },
        ]}
        onCreate={async (values) => {
          await createWarehouse({
            code: String(values.code).trim().toUpperCase(),
            name: String(values.name),
            address_line_1: String(values.address_line_1),
            city: String(values.city),
            state: String(values.state),
            pincode: String(values.pincode).trim(),
            total_skus: Number(values.total_skus || 0),
            capacity_percent: Number(values.capacity_percent || 0),
            manager_name: values.manager_name ? String(values.manager_name) : undefined,
          }).unwrap()
        }}
      />
    </AdminShell>
  )
}
