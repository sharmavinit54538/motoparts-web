'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { BIKE_BRANDS } from '@/data/bikes'

export default function AdminMotorcyclesPage() {
  const rows = BIKE_BRANDS.flatMap((b) =>
    b.models.map((m) => ({
      id: m.id,
      brand: b.name,
      model: m.name,
      years: m.years.map((y) => y.year).join(', '),
    }))
  )
  return (
    <AdminShell title="Motorcycle Management">
      <AdminCrudTable
        title="Motorcycles"
        rows={rows}
        onAddLabel="Add Model"
        columns={[
          { key: 'brand', label: 'Brand' },
          { key: 'model', label: 'Model' },
          { key: 'years', label: 'Years' },
        ]}
      />
    </AdminShell>
  )
}
