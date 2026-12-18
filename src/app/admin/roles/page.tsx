'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface RoleRow {
  id: string
  name: string
  users: number
  permissions: string
}

export default function AdminRolesPage() {
  return (
    <AdminShell title="Roles & Permissions">
      <AdminCrudTable<RoleRow>
        title="Roles"
        resource="roles"
        onAddLabel="Create Role"
        columns={[
          { key: 'name', label: 'Role' },
          { key: 'users', label: 'Assigned Users' },
          { key: 'permissions', label: 'Permissions' },
        ]}
        createFields={[
          { key: 'name', label: 'Role Name', required: true },
          { key: 'users', label: 'Assigned Users', type: 'number', defaultValue: 0 },
          { key: 'permissions', label: 'Permissions', required: true, defaultValue: 'Read Only' },
        ]}
        editFields={[
          { key: 'name', label: 'Role Name', required: true },
          { key: 'users', label: 'Assigned Users', type: 'number', required: true },
          { key: 'permissions', label: 'Permissions', required: true },
        ]}
      />
    </AdminShell>
  )
}
