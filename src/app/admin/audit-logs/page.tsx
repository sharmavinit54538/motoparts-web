'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatDateTime } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import { useAdminAuditLogsQuery } from '@/redux/api'

interface AuditLogRow {
  id: string
  action: string
  resource_type: string
  resource_id: string
  user_id: string
  created_at: string
}

export default function AdminAuditLogsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data, isLoading, isFetching, refetch } = useAdminAuditLogsQuery({ limit: 100 }, { skip })

  const rows: AuditLogRow[] = (data?.items || []).map((a) => ({
    id: String(a.id),
    action: String(a.action || ''),
    resource_type: String(a.resource_type || ''),
    resource_id: String(a.resource_id || '—'),
    user_id: String(a.user_id || 'system'),
    created_at: String(a.created_at || ''),
  }))

  return (
    <AdminShell title="Security Audit Logs">
      <AdminCrudTable<AuditLogRow>
        title="Audit Logs"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'action', label: 'Action', render: (r) => <span className="font-mono text-xs font-bold uppercase text-primary">{r.action}</span> },
          { key: 'resource_type', label: 'Resource' },
          { key: 'resource_id', label: 'Target ID' },
          { key: 'user_id', label: 'Actor ID' },
          { key: 'created_at', label: 'Timestamp', render: (r) => (r.created_at ? formatDateTime(r.created_at) : '—') },
        ]}
      />
    </AdminShell>
  )
}
