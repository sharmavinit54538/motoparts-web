'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

const ROLES = [
  { id: 'role-1', name: 'Super Admin', users: 2, permissions: 'Full Access' },
  { id: 'role-2', name: 'Catalog Manager', users: 4, permissions: 'Products, Categories, Fitment' },
  { id: 'role-3', name: 'Warehouse Ops', users: 8, permissions: 'Inventory, Shipping, Returns' },
]

export default function AdminRolesPage() {
  return (
    <AdminShell title="Roles & Permissions">
      <AdminCrudTable
        title="Roles"
        rows={ROLES}
        onAddLabel="Create Role"
        columns={[
          { key: 'name', label: 'Role' },
          { key: 'users', label: 'Assigned Users' },
          { key: 'permissions', label: 'Permissions' },
        ]}
      />
    </AdminShell>
  )
}
