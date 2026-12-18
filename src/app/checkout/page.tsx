'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, CreditCard, Smartphone, Landmark, Banknote, ShieldCheck, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore, calculateCartTotals } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'
import { formatCurrency } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { Address, PaymentMethod } from '@/types'

const STEPS = ['Contact', 'Address', 'Delivery', 'Payment', 'Review']

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const serverTotals = useCartStore((s) => s.totals)
  const freeShippingThreshold = useCartStore((s) => s.freeShippingThreshold)
  const fetchCart = useCartStore((s) => s.fetchCart)
  const user = useAuthStore((s) => s.user)
  const addresses = useAuthStore((s) => s.addresses)
  const addAddress = useAuthStore((s) => s.addAddress)
  const addPlacedOrder = useAuthStore((s) => s.addPlacedOrder)

  const [step, setStep] = useState(0)
  const [contactName, setContactName] = useState(user?.name || '')
  const [contactEmail, setContactEmail] = useState(user?.email || '')
  const [contactPhone, setContactPhone] = useState(user?.phone || '')
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '')
  const [guestAddress, setGuestAddress] = useState<Address | null>(null)
  const [showNewAddr, setShowNewAddr] = useState(addresses.length === 0)
  const contactDirtyRef = useRef(false)
  const addressDirtyRef = useRef(false)
  const [newLine1, setNewLine1] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newState, setNewState] = useState('')
  const [newPin, setNewPin] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('express')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi')
  const [upiId, setUpiId] = useState('')
  const [placingOrder, setPlacingOrder] = useState(false)

  useEffect(() => {
    if (!contactDirtyRef.current && user) {
      setContactName(user.name)
      setContactEmail(user.email)
      setContactPhone(user.phone)
    }
  }, [user])

  useEffect(() => {
    if (!addressDirtyRef.current) {
      if (addresses.length > 0 && !addresses.some((a) => a.id === selectedAddressId)) {
        const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]
        setSelectedAddressId(defaultAddr.id)
        setShowNewAddr(false)
      } else if (addresses.length === 0) {
        setShowNewAddr(true)
      }
    }
  }, [addresses, selectedAddressId])

  const { subtotal, discount } = calculateCartTotals(items, couponCode, serverTotals)
  const isFreeShipping = subtotal >= freeShippingThreshold
  const extraShipping = isFreeShipping ? 0 : deliveryMethod === 'express' ? 149 : 99
  const tax = Math.round(Math.max(0, subtotal - discount) * 0.18)
  const finalTotal = Math.max(0, subtotal - discount + extraShipping + tax)

  const allAddresses = guestAddress ? [guestAddress, ...addresses] : addresses
  const selectedAddress: Address | null =
    allAddresses.find((a) => a.id === selectedAddressId) || allAddresses[0] || null

  if (items.length === 0) {
    return (
      <StorefrontShell>
        <div className="container-main py-12">
          <EmptyState
            title="Your cart is empty"
            description="Add spare parts or accessories to your cart before proceeding to checkout."
            actionLabel="Explore Spare Parts"
            actionHref="/shop"
          />
        </div>
      </StorefrontShell>
    )
  }

  const handleContactNext = () => {
    if (!contactName.trim() || !contactEmail.includes('@') || contactPhone.trim().length < 8) {
      toast.error('Please enter valid contact name, email, and phone number')
      return
    }
    setStep(1)
  }

  const buildFormAddress = (): Address | null => {
    if (!newLine1.trim() || !newCity.trim() || !newState.trim() || !/^\d{6}$/.test(newPin.trim())) {
      return null
    }
    return {
      id: `addr-checkout-${Date.now()}`,
      userId: user?.id || 'guest',
      type: 'home',
      name: contactName.trim(),
      phone: contactPhone.trim(),
      addressLine1: newLine1.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      pincode: newPin.trim(),
      isDefault: allAddresses.length === 0,
    }
  }

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    const draft = buildFormAddress()
    if (!draft) {
      toast.error('Please fill complete address and 6-digit PIN code')
      return
    }
    if (user) {
      const res = await addAddress({
        type: 'home',
        name: contactName.trim(),
        phone: contactPhone.trim(),
        addressLine1: draft.addressLine1,
        city: draft.city,
        state: draft.state,
        pincode: draft.pincode,
        isDefault: addresses.length === 0,
      })
      if (!res.ok || !res.address) {
        toast.error(res.error || 'Could not save delivery address')
        return
      }
      addressDirtyRef.current = true
      setSelectedAddressId(res.address.id)
    } else {
      addressDirtyRef.current = true
      setGuestAddress(draft)
      setSelectedAddressId(draft.id)
    }
    setNewLine1('')
    setNewCity('')
    setNewState('')
    setNewPin('')
    toast.success('Delivery address selected')
    setShowNewAddr(false)
  }

  const handleAddressNext = async () => {
    if (selectedAddress && !showNewAddr) {
      setStep(2)
      return
    }
    const draft = buildFormAddress()
    if (draft) {
      if (user) {
        const res = await addAddress({
          type: 'home',
          name: contactName.trim(),
          phone: contactPhone.trim(),
          addressLine1: draft.addressLine1,
          city: draft.city,
          state: draft.state,
          pincode: draft.pincode,
          isDefault: addresses.length === 0,
        })
        if (!res.ok || !res.address) {
          toast.error(res.error || 'Could not save delivery address')
          return
        }
        setSelectedAddressId(res.address.id)
      } else {
        setGuestAddress(draft)
        setSelectedAddressId(draft.id)
      }
      addressDirtyRef.current = true
      setShowNewAddr(false)
      setStep(2)
      return
    }
    if (selectedAddress) {
      setStep(2)
      return
    }
    toast.error('Please enter and save a valid delivery address')
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address first')
      setStep(1)
      return
    }
    if (paymentMethod === 'upi' && !upiId.trim().includes('@')) {
      toast.error('Please enter a valid UPI ID')
      setStep(3)
      return
    }
    setPlacingOrder(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingAddress: {
            ...selectedAddress,
            name: contactName.trim() || selectedAddress.name,
            phone: contactPhone.trim() || selectedAddress.phone,
          },
          deliveryMethod,
          paymentMethod,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.order) {
        toast.error(data.error || 'Failed to place order')
        return
      }
      addPlacedOrder(data.order)
      await fetchCart()
      toast.success('Order placed successfully!')
      router.push(`/order-confirmation?orderId=${encodeURIComponent(data.order.id)}`)
    } catch {
      toast.error('Network error while placing order')
    } finally {
      setPlacingOrder(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          Secure Checkout
        </h1>

        <div className="mb-8 flex flex-wrap items-center gap-2">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx <= step && setStep(idx)}
              className={`flex items-center gap-2 rounded-button px-3.5 py-2 text-xs font-semibold transition ${
                idx === step
                  ? 'bg-primary text-white'
                  : idx < step
                  ? 'bg-success/10 text-success'
                  : 'bg-light-white border border-border text-text-secondary'
              }`}
            >
              {idx < step ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{idx + 1}.</span>}
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-card border border-border bg-light-white p-6">
              {step === 0 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">1. Contact Information</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">Full Name</label>
                      <input
                        value={contactName}
                        onChange={(e) => {
                          contactDirtyRef.current = true
                          setContactName(e.target.value)
                        }}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">Phone Number</label>
                      <input
                        value={contactPhone}
                        onChange={(e) => {
                          contactDirtyRef.current = true
                          setContactPhone(e.target.value)
                        }}
                        className="input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Email Address</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => {
                        contactDirtyRef.current = true
                        setContactEmail(e.target.value)
                      }}
                      className="input"
                    />
                  </div>
                  <button type="button" onClick={handleContactNext} className="btn-primary">
                    Continue to Address
                  </button>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold uppercase">2. Delivery Address</h2>
                    <button type="button" onClick={() => setShowNewAddr(!showNewAddr)} className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
                      <Plus className="h-3.5 w-3.5" /> Add New Address
                    </button>
                  </div>

                  {showNewAddr && (
                    <form onSubmit={handleSaveNewAddress} className="grid grid-cols-1 gap-3 rounded-button border border-border bg-light p-4 sm:grid-cols-2">
                      <input required placeholder="Address Line 1" value={newLine1} onChange={(e) => setNewLine1(e.target.value)} className="input sm:col-span-2" />
                      <input required placeholder="City" value={newCity} onChange={(e) => setNewCity(e.target.value)} className="input" />
                      <input required placeholder="State" value={newState} onChange={(e) => setNewState(e.target.value)} className="input" />
                      <input required maxLength={6} placeholder="6-digit PIN Code" value={newPin} onChange={(e) => setNewPin(e.target.value)} className="input" />
                      <button type="submit" className="btn-primary">Save Address</button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {allAddresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`cursor-pointer rounded-card border-2 p-4 transition ${
                          selectedAddress?.id === addr.id ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddress?.id === addr.id}
                          onChange={() => {
                            addressDirtyRef.current = true
                            setSelectedAddressId(addr.id)
                            setShowNewAddr(false)
                          }}
                          className="sr-only"
                        />
                        <p className="text-xs font-bold uppercase text-primary">{addr.type}</p>
                        <p className="mt-1 font-semibold text-sm">{addr.name}</p>
                        <p className="mt-1 text-xs text-text-secondary">{addr.addressLine1}</p>
                        <p className="text-xs text-text-secondary">{addr.city}, {addr.state} - {addr.pincode}</p>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(0)} className="btn-outline">Back</button>
                    <button type="button" onClick={handleAddressNext} className="btn-primary">Continue to Delivery</button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">3. Delivery Method</h2>
                  <div className="space-y-3">
                    <label className={`flex cursor-pointer items-center justify-between rounded-card border-2 p-4 ${deliveryMethod === 'express' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <input type="radio" name="del" checked={deliveryMethod === 'express'} onChange={() => setDeliveryMethod('express')} className="sr-only" />
                      <div>
                        <p className="font-semibold text-sm">Express Air Dispatch (1–2 Days)</p>
                        <p className="text-xs text-text-secondary">Priority air-freight dispatch</p>
                      </div>
                      <span className="font-bold text-sm">{isFreeShipping ? 'FREE' : '₹149'}</span>
                    </label>
                    <label className={`flex cursor-pointer items-center justify-between rounded-card border-2 p-4 ${deliveryMethod === 'standard' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <input type="radio" name="del" checked={deliveryMethod === 'standard'} onChange={() => setDeliveryMethod('standard')} className="sr-only" />
                      <div>
                        <p className="font-semibold text-sm">Standard Surface Shipping (3–5 Days)</p>
                        <p className="text-xs text-text-secondary">Tracked road courier</p>
                      </div>
                      <span className="font-bold text-sm">{isFreeShipping ? 'FREE' : '₹99'}</span>
                    </label>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="btn-outline">Back</button>
                    <button type="button" onClick={() => setStep(3)} className="btn-primary">Continue to Payment</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">4. Payment Method</h2>
                  <p className="text-xs text-text-secondary">Select how you would like to complete your order.</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      { id: 'upi', label: 'UPI', icon: Smartphone },
                      { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', icon: Landmark },
                      { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
                    ].map((pm) => {
                      const Icon = pm.icon
                      return (
                        <label
                          key={pm.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-card border-2 p-4 ${
                            paymentMethod === pm.id ? 'border-primary bg-primary/5' : 'border-border'
                          }`}
                        >
                          <input
                            type="radio"
                            name="pm"
                            checked={paymentMethod === pm.id}
                            onChange={() => setPaymentMethod(pm.id as PaymentMethod)}
                            className="sr-only"
                          />
                          <Icon className="h-5 w-5 text-primary" />
                          <span className="text-sm font-medium">{pm.label}</span>
                        </label>
                      )
                    })}
                  </div>
                  {paymentMethod === 'upi' && (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">UPI ID</label>
                      <input
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        className="input max-w-xs"
                      />
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(2)} className="btn-outline">Back</button>
                    <button
                      type="button"
                      onClick={() => {
                        if (paymentMethod === 'upi' && !upiId.trim().includes('@')) {
                          toast.error('Please enter a valid UPI ID')
                          return
                        }
                        setStep(4)
                      }}
                      className="btn-primary"
                    >
                      Review Order
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && selectedAddress && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">5. Review &amp; Confirm</h2>
                  <div className="rounded-button bg-light p-4 text-sm space-y-1">
                    <p><strong>Contact:</strong> {contactName} ({contactPhone})</p>
                    <p><strong>Ship to:</strong> {selectedAddress.addressLine1}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}</p>
                    <p><strong>Payment:</strong> {paymentMethod.toUpperCase()}</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(3)} className="btn-outline">Back</button>
                    <button
                      type="button"
                      disabled={placingOrder}
                      onClick={handlePlaceOrder}
                      className="btn-primary px-8 disabled:opacity-60"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {placingOrder ? 'Placing Order...' : `Place Order (${formatCurrency(finalTotal)})`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-card border border-border bg-light-white p-5 space-y-3">
              <h3 className="font-heading text-lg font-bold uppercase">Order Summary</h3>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Items ({items.length})</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-success">
                  <span>Discount</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Shipping</span>
                <span>{extraShipping === 0 ? 'FREE' : formatCurrency(extraShipping)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Estimated GST (18%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-bold text-base">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
