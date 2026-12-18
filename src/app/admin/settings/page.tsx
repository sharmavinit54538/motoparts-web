'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'

export default function AdminSettingsPage() {
  const [storeName, setStoreName] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(1999)
  const [supportEmail, setSupportEmail] = useState('')
  const [supportPhone, setSupportPhone] = useState('')
  const [officeAddress, setOfficeAddress] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.settings) {
          setStoreName(data.settings.storeName || '')
          setCurrency(data.settings.currency || 'INR')
          setFreeShippingThreshold(Number(data.settings.freeShippingThreshold ?? 1999))
          setSupportEmail(data.settings.supportEmail || '')
          setSupportPhone(data.settings.supportPhone || '')
          setOfficeAddress(data.settings.officeAddress || '')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          currency,
          freeShippingThreshold,
          supportEmail,
          supportPhone,
          officeAddress,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to save settings')
        return
      }
      toast.success('Store settings saved')
    } catch {
      toast.error('Network error saving settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell title="Store Settings">
      {loading ? (
        <div className="max-w-2xl rounded-card border border-border bg-light-white p-6 text-xs text-text-secondary shadow-card">
          Loading store settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="max-w-2xl rounded-card border border-border bg-light-white p-6 space-y-4 shadow-card"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Store Name</label>
            <input required value={storeName} onChange={(e) => setStoreName(e.target.value)} className="input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Currency</label>
            <input value={currency} disabled className="input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              min={0}
              required
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
              className="input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Support Email</label>
              <input type="email" required value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Support Phone</label>
              <input required value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Registered Office Address</label>
            <textarea rows={2} value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      )}
    </AdminShell>
  )
}
