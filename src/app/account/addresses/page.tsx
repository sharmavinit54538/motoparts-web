'use client'

import { useState } from 'react'
import { MapPin, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  addAddressThunk,
  removeAddressThunk,
  setDefaultAddressThunk,
  validateServiceabilityThunk,
} from '@/redux/slices/authSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'

export default function AddressesPage() {
  const dispatch = useAppDispatch()
  const { user, isLoaded, addresses } = useAppSelector((s) => s.auth)
  const [showForm, setShowForm] = useState(false)
  const [type, setType] = useState<'home' | 'work' | 'other'>('home')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [line1, setLine1] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(pincode.trim())) {
      toast.error('Enter a valid 6-digit PIN code')
      return
    }
    setSubmitting(true)
    try {
      await dispatch(validateServiceabilityThunk(pincode.trim())).unwrap().catch(() => null)
      await dispatch(
        addAddressThunk({
          type,
          name: name.trim(),
          phone: phone.trim(),
          address_line_1: line1.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          is_default: addresses.length === 0,
        })
      ).unwrap()
      toast.success('Address saved')
      setShowForm(false)
      setName('')
      setPhone('')
      setLine1('')
      setCity('')
      setState('')
      setPincode('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save address'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Account', href: '/account' }, { label: 'Saved Addresses' }]} />
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">Saved Addresses</h1>
          {user && (
            <button type="button" onClick={() => setShowForm(!showForm)} className="btn-primary text-xs">
              <Plus className="h-4 w-4" /> Add Address
            </button>
          )}
        </div>

        {isLoaded && !user ? (
          <EmptyState
            title="Sign in to manage addresses"
            description="Saved delivery addresses are stored securely in your account."
            actionLabel="Sign In"
            actionHref="/login"
          />
        ) : (
          <>
            {showForm && (
              <form onSubmit={handleAdd} className="mb-8 rounded-card border border-border bg-light-white p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <select value={type} onChange={(e) => setType(e.target.value as 'home' | 'work' | 'other')} className="input">
                  <option value="home">Home</option>
                  <option value="work">Work / Garage</option>
                  <option value="other">Other</option>
                </select>
                <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="input" />
                <input required placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
                <input required maxLength={6} placeholder="6-digit PIN Code" value={pincode} onChange={(e) => setPincode(e.target.value)} className="input" />
                <input required placeholder="Address Line 1" value={line1} onChange={(e) => setLine1(e.target.value)} className="input sm:col-span-2" />
                <input required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="input" />
                <input required placeholder="State" value={state} onChange={(e) => setState(e.target.value)} className="input" />
                <button type="submit" disabled={submitting} className="btn-primary sm:col-span-2 sm:w-fit disabled:opacity-60">
                  {submitting ? 'Saving...' : 'Save Address'}
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <EmptyState
                title="No saved addresses yet"
                description="Add a shipping address for faster checkout."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((a) => (
                  <div key={a.id} className="card border border-border p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-primary">
                          <MapPin className="h-3.5 w-3.5" /> {a.type}
                        </span>
                        {a.isDefault && <span className="badge-success">Default</span>}
                      </div>
                      <p className="mt-2 font-semibold">{a.name}</p>
                      <p className="text-sm text-text-secondary">{a.addressLine1}</p>
                      <p className="text-sm text-text-secondary">{a.city}, {a.state} - {a.pincode}</p>
                      <p className="mt-1 text-xs text-text-secondary">{a.phone}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                      {!a.isDefault && (
                        <button
                          type="button"
                          onClick={() => dispatch(setDefaultAddressThunk(a.id))}
                          className="font-semibold text-primary hover:underline"
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => dispatch(removeAddressThunk(a.id))}
                        className="inline-flex items-center gap-1 text-text-secondary hover:text-error ml-auto"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </StorefrontShell>
  )
}
