'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

interface AdminCouponRow {
  id: string
  code: string
  description: string
  type: string
  value: number
  minOrderAmount: number
  usedCount: number
  usageLimit: number
  isActive: boolean
}

export default function AdminCouponsPage() {
  return (
    <AdminShell title="Coupons & Discounts">
      <AdminCrudTable<AdminCouponRow>
        title="Coupons"
        resource="coupons"
        onAddLabel="Create Coupon"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'description', label: 'Description' },
          { key: 'usedCount', label: 'Used' },
          { key: 'usageLimit', label: 'Limit' },
          { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
        ]}
        createFields={[
          { key: 'code', label: 'Coupon Code', required: true },
          { key: 'description', label: 'Description', required: true },
          { key: 'type', label: 'Discount Type', type: 'select', options: ['percentage', 'fixed'], defaultValue: 'percentage' },
          { key: 'value', label: 'Discount Value', type: 'number', required: true, defaultValue: 10 },
          { key: 'minOrderAmount', label: 'Minimum Order (INR)', type: 'number', defaultValue: 999 },
          { key: 'maxDiscount', label: 'Max Discount Cap (INR)', type: 'number', defaultValue: 500 },
          { key: 'usageLimit', label: 'Usage Limit', type: 'number', defaultValue: 500 },
          { key: 'isActive', label: 'Active Immediately', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'description', label: 'Description', required: true },
          { key: 'usageLimit', label: 'Usage Limit', type: 'number', required: true },
          { key: 'isActive', label: 'Active', type: 'checkbox' },
        ]}
      />
    </AdminShell>
  )
}
