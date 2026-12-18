'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateCouponMutation,
  useAdminDeleteCouponMutation,
  useAdminListCouponsQuery,
  useAdminUpdateCouponMutation,
} from '@/redux/api'

interface AdminCouponRow {
  id: string
  code: string
  description: string
  type: string
  value: number
  min_order_amount: number
  used_count: number
  usage_limit: number
  is_active: boolean
}

export default function AdminCouponsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListCouponsQuery(undefined, { skip })
  const [createCoupon] = useAdminCreateCouponMutation()
  const [updateCoupon] = useAdminUpdateCouponMutation()
  const [deleteCoupon] = useAdminDeleteCouponMutation()

  const rows: AdminCouponRow[] = data.map((c) => ({
    id: String(c.id),
    code: String(c.code || ''),
    description: String(c.description || ''),
    type: String(c.type || 'percentage'),
    value: Number(c.value ?? 0),
    min_order_amount: Number(c.min_order_amount ?? 0),
    used_count: Number(c.used_count ?? 0),
    usage_limit: Number(c.usage_limit ?? 0),
    is_active: c.is_active !== false,
  }))

  return (
    <AdminShell title="Coupons & Discounts">
      <AdminCrudTable<AdminCouponRow>
        title="Coupons"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Create Coupon"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'description', label: 'Description' },
          { key: 'value', label: 'Value', render: (r) => (r.type === 'percentage' ? `${r.value}%` : `₹${r.value}`) },
          { key: 'used_count', label: 'Used' },
          { key: 'usage_limit', label: 'Limit', render: (r) => (r.usage_limit > 0 ? r.usage_limit : '∞') },
          { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
        ]}
        createFields={[
          { key: 'code', label: 'Coupon Code', required: true },
          { key: 'description', label: 'Description', required: true },
          { key: 'type', label: 'Discount Type', type: 'select', options: ['percentage', 'fixed'], defaultValue: 'percentage' },
          { key: 'value', label: 'Discount Value', type: 'number', required: true, defaultValue: 10 },
          { key: 'min_order_amount', label: 'Minimum Order (INR)', type: 'number', defaultValue: 999 },
          { key: 'max_discount_amount', label: 'Max Discount Cap (INR)', type: 'number', defaultValue: 500 },
          { key: 'usage_limit', label: 'Usage Limit', type: 'number', defaultValue: 500 },
          { key: 'valid_days', label: 'Valid For (Days)', type: 'number', defaultValue: 90 },
          { key: 'is_active', label: 'Active Immediately', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'description', label: 'Description', required: true },
          { key: 'usage_limit', label: 'Usage Limit', type: 'number', required: true },
          { key: 'is_active', label: 'Active', type: 'checkbox' },
        ]}
        onCreate={async (values) => {
          const now = new Date()
          const validUntil = new Date(now.getTime() + Number(values.valid_days || 90) * 86400_000)
          await createCoupon({
            code: String(values.code).trim().toUpperCase(),
            description: String(values.description),
            type: String(values.type || 'percentage'),
            value: Number(values.value),
            min_order_amount: Number(values.min_order_amount || 0),
            max_discount_amount: Number(values.max_discount_amount || 0) || undefined,
            usage_limit: Number(values.usage_limit || 0) || undefined,
            valid_from: now.toISOString(),
            valid_until: validUntil.toISOString(),
            is_active: Boolean(values.is_active),
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updateCoupon({
            couponId: row.id,
            data: {
              description: String(values.description),
              usage_limit: Number(values.usage_limit) || undefined,
              is_active: Boolean(values.is_active),
            },
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deleteCoupon(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
