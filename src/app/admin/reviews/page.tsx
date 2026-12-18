'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { ProductReview } from '@/types'

export default function AdminReviewsPage() {
  return (
    <AdminShell title="Reviews & Ratings">
      <AdminCrudTable<ProductReview>
        title="Reviews"
        resource="reviews"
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
