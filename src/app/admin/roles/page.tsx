'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import { useAdminListRolesQuery } from '@/redux/api'

interface RoleRow {
  id: string
  role: string
  users: number
  permissions: string
}

export default function AdminRolesPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListRolesQuery(undefined, { skip })

  const rows: RoleRow[] = data.map((r) => ({
    id: String(r.role || r.name || Math.random()),
    role: String(r.role || r.name || ''),
    users: Number(r.users ?? 0),
    permissions: Array.isArray(r.permissions) ? r.permissions.join(', ') : String(r.permissions || ''),
  }))

  return (
    <AdminShell title="Roles & Permissions">
      <AdminCrudTable<RoleRow>
        title="Roles"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'role', label: 'Role', render: (r) => <span className="uppercase font-bold">{r.role}</span> },
          { key: 'users', label: 'Assigned Users' },
          { key: 'permissions', label: 'Permissions' },
        ]}
      />
    </AdminShell>
  )
}
