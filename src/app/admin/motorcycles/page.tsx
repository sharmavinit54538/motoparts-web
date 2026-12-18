'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface MotorcycleRow {
  id: string
  brand: string
  model: string
  years: string
}

export default function AdminMotorcyclesPage() {
  return (
    <AdminShell title="Motorcycle Management">
      <AdminCrudTable<MotorcycleRow>
        title="Motorcycles"
        resource="motorcycles"
        onAddLabel="Add Model"
        columns={[
          { key: 'brand', label: 'Brand' },
          { key: 'model', label: 'Model' },
          { key: 'years', label: 'Years' },
        ]}
        createFields={[
          { key: 'brand', label: 'Manufacturer Brand', required: true },
          { key: 'model', label: 'Model Name', required: true },
          { key: 'years', label: 'Model Year', type: 'number', required: true, defaultValue: 2025 },
        ]}
      />
    </AdminShell>
  )
}
