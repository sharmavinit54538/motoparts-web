'use client'

import { CheckCircle2, CreditCard, Truck, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { getErrorMessage } from '@/lib/api/config'
import { mapReturn } from '@/lib/api/mappers'
import { formatCurrency } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminApproveReturnMutation,
  useAdminListReturnsQuery,
  useAdminProcessRefundMutation,
  useAdminRejectReturnMutation,
  useAdminScheduleReturnPickupMutation,
} from '@/redux/api'
import { ReturnRequest } from '@/types'

export default function AdminReturnsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data, isLoading, isFetching, refetch } = useAdminListReturnsQuery({ limit: 100 }, { skip })
  const [approveReturn] = useAdminApproveReturnMutation()
  const [rejectReturn] = useAdminRejectReturnMutation()
  const [schedulePickup] = useAdminScheduleReturnPickupMutation()
  const [processRefund] = useAdminProcessRefundMutation()

  const rows: ReturnRequest[] = (data?.items || []).map(mapReturn)

  return (
    <AdminShell title="Returns & Refunds">
      <AdminCrudTable<ReturnRequest>
        title="Returns"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        columns={[
          { key: 'returnNumber', label: 'Return #', render: (r) => r.returnNumber || r.id },
          { key: 'orderId', label: 'Order ID' },
          { key: 'amount', label: 'Refund', render: (r) => formatCurrency(r.amount) },
          { key: 'reason', label: 'Reason' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => <span className="badge-info capitalize">{r.status.replace(/_/g, ' ')}</span>,
          },
        ]}
        rowActions={(r) => (
          <div className="inline-flex items-center gap-1">
            {r.status === 'requested' && (
              <>
                <button
                  type="button"
                  title="Approve Return"
                  onClick={async () => {
                    try {
                      await approveReturn({ returnId: r.id }).unwrap()
                      toast.success('Return approved')
                    } catch (err) {
                      toast.error(getErrorMessage(err, 'Failed to approve'))
                    }
                  }}
                  className="rounded p-1 text-success hover:bg-success/10"
                >
                  <CheckCircle2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Reject Return"
                  onClick={async () => {
                    try {
                      await rejectReturn({ returnId: r.id, reason: 'Does not meet return eligibility' }).unwrap()
                      toast.success('Return rejected')
                    } catch (err) {
                      toast.error(getErrorMessage(err, 'Failed to reject'))
                    }
                  }}
                  className="rounded p-1 text-error hover:bg-error/10"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              </>
            )}
            {(r.status === 'approved' || r.status === 'pickup_scheduled') && (
              <button
                type="button"
                title="Mark Picked Up"
                onClick={async () => {
                  try {
                    await schedulePickup({
                      returnId: r.id,
                      mark_picked_up: true,
                      restock_eligible: true,
                    }).unwrap()
                    toast.success('Return pickup recorded')
                  } catch (err) {
                    toast.error(getErrorMessage(err, 'Pickup update failed'))
                  }
                }}
                className="rounded p-1 text-primary hover:bg-primary/10"
              >
                <Truck className="h-4 w-4" />
              </button>
            )}
            {(r.status === 'picked_up' || r.status === 'inspection_pending' || r.status === 'approved') && (
              <button
                type="button"
                title="Process Refund"
                onClick={async () => {
                  try {
                    await processRefund({ returnId: r.id, method: 'original_payment' }).unwrap()
                    toast.success('Refund processed & inventory updated')
                  } catch (err) {
                    toast.error(getErrorMessage(err, 'Refund failed'))
                  }
                }}
                className="rounded p-1 text-success hover:bg-success/10"
              >
                <CreditCard className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      />
    </AdminShell>
  )
}
