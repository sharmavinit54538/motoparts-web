'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { Category } from '@/types'

export default function AdminCategoriesPage() {
  return (
    <AdminShell title="Category Management">
      <AdminCrudTable<Category>
        title="Categories"
        resource="categories"
        onAddLabel="Add Category"
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'slug', label: 'Slug' },
          { key: 'productCount', label: 'Products' },
        ]}
        createFields={[
          { key: 'name', label: 'Category Name', required: true },
          { key: 'slug', label: 'URL Slug', required: true },
          { key: 'description', label: 'Description' },
        ]}
        editFields={[
          { key: 'name', label: 'Category Name', required: true },
          { key: 'slug', label: 'URL Slug', required: true },
        ]}
      />
    </AdminShell>
  )
}
