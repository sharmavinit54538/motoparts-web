'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { getErrorMessage } from '@/lib/api/config'
import { mapPublicSettings } from '@/lib/api/mappers'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { useAdminGetSettingsQuery, useAdminUpdateSettingsMutation } from '@/redux/api'
import { fetchMetaThunk } from '@/redux/slices/storefrontSlice'

export default function AdminSettingsPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data: rawSettings, isLoading } = useAdminGetSettingsQuery(undefined, { skip })
  const [updateSettings, { isLoading: saving }] = useAdminUpdateSettingsMutation()

  const [storeName, setStoreName] = useState('MOTOPARTS')
  const [currency, setCurrency] = useState('INR')
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(1999)
  const [standardShippingCost, setStandardShippingCost] = useState(99)
  const [expressShippingCost, setExpressShippingCost] = useState(149)
  const [supportEmail, setSupportEmail] = useState('')
  const [supportPhone, setSupportPhone] = useState('')
  const [officeAddress, setOfficeAddress] = useState('')

  useEffect(() => {
    if (rawSettings) {
      const mapped = mapPublicSettings(rawSettings)
      setStoreName(mapped.storeName)
      setCurrency(mapped.currency)
      setFreeShippingThreshold(mapped.freeShippingThreshold)
      setStandardShippingCost(mapped.standardShippingCost ?? 99)
      setExpressShippingCost(mapped.expressShippingCost ?? 149)
      setSupportEmail(mapped.supportEmail)
      setSupportPhone(mapped.supportPhone)
      setOfficeAddress(mapped.officeAddress)
    }
  }, [rawSettings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateSettings({
        settings: {
          general: {
            store_name: storeName,
            currency,
            support_email: supportEmail,
            support_phone: supportPhone,
            office_address: officeAddress,
          },
          shipping: {
            free_shipping_threshold: freeShippingThreshold,
            standard_cost: standardShippingCost,
            express_cost: expressShippingCost,
          },
        },
      }).unwrap()
      dispatch(fetchMetaThunk())
      toast.success('Store settings saved')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save settings'))
    }
  }

  return (
    <AdminShell title="Store Settings">
      {isLoading ? (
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Standard Shipping (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={standardShippingCost}
                onChange={(e) => setStandardShippingCost(Number(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Express Shipping (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={expressShippingCost}
                onChange={(e) => setExpressShippingCost(Number(e.target.value))}
                className="input"
              />
            </div>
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
