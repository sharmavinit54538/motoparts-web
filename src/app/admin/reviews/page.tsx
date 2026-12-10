'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_REVIEWS } from '@/data/admin'

export default function AdminReviewsPage() {
  return (
    <AdminShell title="Reviews & Ratings">
      <AdminCrudTable
        title="Reviews"
        rows={MOCK_REVIEWS}
        onAddLabel="Moderate"
        columns={[
          { key: 'userName', label: 'Customer' },
          { key: 'rating', label: 'Rating' },
          { key: 'title', label: 'Title' },
          { key: 'verified', label: 'Verified', render: (r) => (r.verified ? 'Verified' : 'Unverified') },
        ]}
      />
    </AdminShell>
  )
}
