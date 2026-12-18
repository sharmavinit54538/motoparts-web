'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateCompatibilityMutation,
  useAdminDeleteCompatibilityMutation,
  useAdminListCompatibilitiesQuery,
  useAdminListProductsQuery,
  useListBikeBrandsQuery,
} from '@/redux/api'

interface CompatibilityRow {
  id: string
  product_name: string
  bike_brand: string
  bike_model: string
  year: string
  variant: string
  compatibility: string
}

export default function AdminCompatibilityPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data, isLoading, isFetching, refetch } = useAdminListCompatibilitiesQuery({ limit: 100 }, { skip })
  const { data: prodRes } = useAdminListProductsQuery({ limit: 100 }, { skip })
  const { data: bikeBrands = [] } = useListBikeBrandsQuery({ include_hierarchy: true }, { skip })

  const [createCompat] = useAdminCreateCompatibilityMutation()
  const [deleteCompat] = useAdminDeleteCompatibilityMutation()

  const rows: CompatibilityRow[] = (data?.items || []).map((c) => ({
    id: String(c.id),
    product_name: String(c.product_name || c.product_id || ''),
    bike_brand: String(c.bike_brand || ''),
    bike_model: String(c.bike_model || ''),
    year: String(c.year ?? ''),
    variant: String(c.variant || 'All Variants'),
    compatibility: String(c.compatibility || 'confirmed'),
  }))

  const productOptions = (prodRes?.items || []).map((p) => ({
    value: p.id,
    label: `${p.sku} - ${p.name}`,
  }))

  const yearOptions: Array<{ value: string; label: string }> = []
  for (const bb of bikeBrands) {
    for (const m of bb.models || []) {
      for (const y of m.years || []) {
        yearOptions.push({
          value: `${bb.id}|${m.id}|${y.id}`,
          label: `${bb.name} ${m.name} (${y.year})`,
        })
      }
    }
  }

  return (
    <AdminShell title="Parts Compatibility">
      <AdminCrudTable<CompatibilityRow>
        title="Compatibility"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Link Fitment"
        columns={[
          { key: 'product_name', label: 'Product' },
          { key: 'bike_brand', label: 'Bike Brand' },
          { key: 'bike_model', label: 'Bike Model' },
          { key: 'year', label: 'Year' },
          { key: 'variant', label: 'Variant' },
          {
            key: 'compatibility',
            label: 'Status',
            render: (r) => <span className="badge-success uppercase">{r.compatibility}</span>,
          },
        ]}
        createFields={[
          { key: 'product_id', label: 'Spare Part', type: 'select', options: productOptions, required: true },
          { key: 'bike_year_combo', label: 'Motorcycle Model & Year', type: 'select', options: yearOptions, required: true },
          { key: 'compatibility', label: 'Status', type: 'select', options: ['confirmed', 'unverified', 'incompatible'], defaultValue: 'confirmed' },
          { key: 'notes', label: 'Fitment Notes' },
        ]}
        onCreate={async (values) => {
          const [bike_brand_id, bike_model_id, bike_year_id] = String(values.bike_year_combo || '').split('|')
          await createCompat({
            product_id: String(values.product_id),
            bike_brand_id,
            bike_model_id,
            bike_year_id,
            compatibility: String(values.compatibility || 'confirmed'),
            notes: values.notes ? String(values.notes) : undefined,
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deleteCompat(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
