'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'

const BANNERS = [
  { id: 'ban-1', title: 'Hero: Your Bike. Your Parts.', placement: 'Homepage Hero', status: 'Active' },
  { id: 'ban-2', title: 'Interactive Parts Explorer', placement: 'Mid-Page Strip', status: 'Active' },
  { id: 'ban-3', title: 'Track Day Brake Deals', placement: 'Offers Page', status: 'Scheduled' },
]

export default function AdminBannersPage() {
  return (
    <AdminShell title="Homepage Banner Management">
      <AdminCrudTable
        title="Banners"
        rows={BANNERS}
        onAddLabel="Add Banner"
        columns={[
          { key: 'title', label: 'Banner Title' },
          { key: 'placement', label: 'Placement' },
          { key: 'status', label: 'Status' },
        ]}
      />
    </AdminShell>
  )
}
