'use client'

import { CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { getErrorMessage } from '@/lib/api/config'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminApproveReviewMutation,
  useAdminListReviewsQuery,
  useAdminRejectReviewMutation,
} from '@/redux/api'

interface ReviewRow {
  id: string
  product_name: string
  user_name: string
  rating: number
  title: string
  comment: string
  is_approved: boolean
}

export default function AdminReviewsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListReviewsQuery(undefined, { skip })
  const [approveReview] = useAdminApproveReviewMutation()
  const [rejectReview] = useAdminRejectReviewMutation()

  const rows: ReviewRow[] = data.map((r) => ({
    id: r.id,
    product_name: r.product_name || r.product_id,
    user_name: r.user_name || 'Verified Rider',
    rating: r.rating,
    title: r.title || '',
    comment: r.comment || '',
    is_approved: Boolean(r.is_approved),
  }))

  return (
    <AdminShell title="Reviews & Moderation">
      <AdminCrudTable<ReviewRow>
        title="Reviews"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'product_name', label: 'Product' },
          { key: 'user_name', label: 'Customer' },
          { key: 'rating', label: 'Rating', render: (r) => `${r.rating} ★` },
          { key: 'title', label: 'Title' },
          {
            key: 'is_approved',
            label: 'Status',
            render: (r) => (
              <span className={r.is_approved ? 'badge-success' : 'badge-info'}>
                {r.is_approved ? 'Approved' : 'Pending'}
              </span>
            ),
          },
        ]}
        rowActions={(row) => (
          <div className="inline-flex items-center gap-1">
            {!row.is_approved && (
              <button
                type="button"
                title="Approve Review"
                onClick={async () => {
                  try {
                    await approveReview(row.id).unwrap()
                    toast.success('Review approved')
                  } catch (err) {
                    toast.error(getErrorMessage(err, 'Approval failed'))
                  }
                }}
                className="rounded p-1 text-success hover:bg-success/10"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              title="Reject / Remove Review"
              onClick={async () => {
                try {
                  await rejectReview(row.id).unwrap()
                  toast.success('Review rejected')
                } catch (err) {
                  toast.error(getErrorMessage(err, 'Reject failed'))
                }
              }}
              className="rounded p-1 text-error hover:bg-error/10"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}
      />
    </AdminShell>
  )
}
