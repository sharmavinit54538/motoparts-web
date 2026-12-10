'use client'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'

export default function AdminSettingsPage() {
  return (
    <AdminShell title="Store Settings">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Store settings saved (mock)')
        }}
        className="max-w-2xl rounded-card border border-border bg-light-white p-6 space-y-4 shadow-card"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Store Name</label>
          <input defaultValue="MOTOPARTS India" className="input" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
          <input defaultValue="INR (₹)" disabled className="input" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Free Shipping Threshold (₹)</label>
          <input type="number" defaultValue={1999} className="input" />
        </div>
        <button type="submit" className="btn-primary">Save Settings</button>
      </form>
    </AdminShell>
  )
}
