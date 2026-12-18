'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateCategoryMutation,
  useAdminDeleteCategoryMutation,
  useAdminListCategoriesQuery,
  useAdminUpdateCategoryMutation,
} from '@/redux/api'

interface CategoryRow {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  display_order: number
  is_active: boolean
}

export default function AdminCategoriesPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListCategoriesQuery(undefined, { skip })
  const [createCategory] = useAdminCreateCategoryMutation()
  const [updateCategory] = useAdminUpdateCategoryMutation()
  const [deleteCategory] = useAdminDeleteCategoryMutation()

  const rows: CategoryRow[] = data.map((c) => ({
    id: String(c.id),
    name: String(c.name || ''),
    slug: String(c.slug || ''),
    description: c.description ? String(c.description) : '',
    icon: c.icon ? String(c.icon) : 'Cog',
    display_order: Number(c.display_order ?? 0),
    is_active: c.is_active !== false,
  }))

  return (
    <AdminShell title="Category Management">
      <AdminCrudTable<CategoryRow>
        title="Categories"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Category"
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'slug', label: 'Slug' },
          { key: 'display_order', label: 'Order' },
          { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
        ]}
        createFields={[
          { key: 'name', label: 'Category Name', required: true },
          { key: 'slug', label: 'URL Slug', required: true },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'icon', label: 'Icon Name', defaultValue: 'Cog' },
          { key: 'display_order', label: 'Display Order', type: 'number', defaultValue: 0 },
          { key: 'is_active', label: 'Active', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'name', label: 'Category Name', required: true },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'icon', label: 'Icon Name' },
          { key: 'display_order', label: 'Display Order', type: 'number' },
          { key: 'is_active', label: 'Active', type: 'checkbox' },
        ]}
        onCreate={async (values) => {
          await createCategory({
            name: String(values.name),
            slug: String(values.slug),
            description: values.description ? String(values.description) : undefined,
            icon: values.icon ? String(values.icon) : undefined,
            display_order: Number(values.display_order || 0),
            is_active: Boolean(values.is_active),
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updateCategory({
            catId: row.id,
            data: {
              name: String(values.name),
              description: values.description ? String(values.description) : undefined,
              icon: values.icon ? String(values.icon) : undefined,
              display_order: Number(values.display_order || 0),
              is_active: Boolean(values.is_active),
            },
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deleteCategory(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
