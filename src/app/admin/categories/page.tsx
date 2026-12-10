'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { CATEGORIES } from '@/data/categories'

export default function AdminCategoriesPage() {
  return (
    <AdminShell title="Category Management">
      <AdminCrudTable
        title="Categories"
        rows={CATEGORIES}
        onAddLabel="Add Category"
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'slug', label: 'Slug' },
          { key: 'productCount', label: 'Products' },
        ]}
      />
    </AdminShell>
  )
}
