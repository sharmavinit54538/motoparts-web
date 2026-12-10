'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { MOCK_COUPONS } from '@/data/admin'

export default function AdminCouponsPage() {
  return (
    <AdminShell title="Coupons & Discounts">
      <AdminCrudTable
        title="Coupons"
        rows={MOCK_COUPONS}
        onAddLabel="Create Coupon"
        columns={[
          { key: 'code', label: 'Code' },
          { key: 'description', label: 'Description' },
          { key: 'usedCount', label: 'Used' },
          { key: 'usageLimit', label: 'Limit' },
          { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
        ]}
      />
    </AdminShell>
  )
}
