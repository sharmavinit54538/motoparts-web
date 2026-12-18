'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateBrandMutation,
  useAdminDeleteBrandMutation,
  useAdminListBrandsQuery,
  useAdminUpdateBrandMutation,
} from '@/redux/api'

interface BrandRow {
  id: string
  name: string
  slug: string
  description?: string
  is_oem: boolean
  is_active: boolean
}

export default function AdminBrandsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListBrandsQuery(undefined, { skip })
  const [createBrand] = useAdminCreateBrandMutation()
  const [updateBrand] = useAdminUpdateBrandMutation()
  const [deleteBrand] = useAdminDeleteBrandMutation()

  const rows: BrandRow[] = data.map((b) => ({
    id: String(b.id),
    name: String(b.name || ''),
    slug: String(b.slug || ''),
    description: b.description ? String(b.description) : '',
    is_oem: Boolean(b.is_oem),
    is_active: b.is_active !== false,
  }))

  return (
    <AdminShell title="Brand Management">
      <AdminCrudTable<BrandRow>
        title="Brands"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Brand"
        columns={[
          { key: 'name', label: 'Brand Name' },
          { key: 'slug', label: 'Slug' },
          { key: 'is_oem', label: 'Type', render: (r) => (r.is_oem ? 'OEM' : 'Aftermarket') },
          { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
        ]}
        createFields={[
          { key: 'name', label: 'Brand Name', required: true },
          { key: 'slug', label: 'URL Slug' },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'is_oem', label: 'OEM Manufacturer', type: 'checkbox', defaultValue: false },
          { key: 'is_active', label: 'Active', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'name', label: 'Brand Name', required: true },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'is_oem', label: 'OEM Manufacturer', type: 'checkbox' },
          { key: 'is_active', label: 'Active', type: 'checkbox' },
        ]}
        onCreate={async (values) => {
          await createBrand({
            name: String(values.name),
            slug: values.slug ? String(values.slug) : undefined,
            description: values.description ? String(values.description) : undefined,
            is_oem: Boolean(values.is_oem),
            is_active: Boolean(values.is_active),
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updateBrand({
            brandId: row.id,
            data: {
              name: String(values.name),
              description: values.description ? String(values.description) : undefined,
              is_oem: Boolean(values.is_oem),
              is_active: Boolean(values.is_active),
            },
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deleteBrand(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
