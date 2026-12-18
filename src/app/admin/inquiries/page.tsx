'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatDate } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import { useAdminListInquiriesQuery } from '@/redux/api'

interface InquiryRow {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: string
  created_at: string
}

export default function AdminInquiriesPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListInquiriesQuery(undefined, { skip })

  const rows: InquiryRow[] = data.map((i) => ({
    id: String(i.id),
    name: String(i.name || ''),
    email: String(i.email || ''),
    subject: String(i.subject || 'General Inquiry'),
    message: String(i.message || ''),
    status: String(i.status || 'new'),
    created_at: String(i.created_at || ''),
  }))

  return (
    <AdminShell title="Customer Inquiries">
      <AdminCrudTable<InquiryRow>
        title="Contact Inquiries"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'subject', label: 'Subject' },
          { key: 'message', label: 'Message' },
          { key: 'status', label: 'Status', render: (r) => <span className="badge-info uppercase">{r.status}</span> },
          { key: 'created_at', label: 'Date', render: (r) => (r.created_at ? formatDate(r.created_at) : '—') },
        ]}
      />
    </AdminShell>
  )
}
