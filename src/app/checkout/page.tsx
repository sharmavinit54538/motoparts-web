'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  ShieldCheck,
  Plus,
  KeyRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  addAddressThunk,
  sendOtpThunk,
  updateCustomerProfileThunk,
  validateServiceabilityThunk,
  verifyOtpThunk,
} from '@/redux/slices/authSlice'
import { calculateCartTotals } from '@/redux/slices/cartSlice'
import {
  calculateCheckoutThunk,
  initiateCodPaymentThunk,
  placeOrderThunk,
  validateCheckoutThunk,
} from '@/redux/slices/ordersSlice'
import { formatCurrency } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'
import { Address, PaymentMethod } from '@/types'

const STEPS = ['Contact & Verify', 'Address', 'Delivery', 'Payment', 'Review']

export default function CheckoutPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()

  const items = useAppSelector((s) => s.cart.items)
  const couponCode = useAppSelector((s) => s.cart.couponCode)
  const serverTotals = useAppSelector((s) => s.cart.totals)
  const freeShippingThreshold = useAppSelector((s) => s.cart.freeShippingThreshold)
  const user = useAppSelector((s) => s.auth.user)
  const addresses = useAppSelector((s) => s.auth.addresses)
  const otpChallenge = useAppSelector((s) => s.auth.otpChallenge)
  const checkoutCalc = useAppSelector((s) => s.orders.checkoutCalculation)

  const [step, setStep] = useState(0)
  const [contactName, setContactName] = useState(user?.name || '')
  const [contactEmail, setContactEmail] = useState(user?.email || '')
  const [contactPhone, setContactPhone] = useState(user?.phone || '')

  const [otpRequested, setOtpRequested] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [verifyingOtp, setVerifyingOtp] = useState(false)

  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '')
  const [showNewAddr, setShowNewAddr] = useState(addresses.length === 0)
  const contactDirtyRef = useRef(false)
  const addressDirtyRef = useRef(false)

  const [newLine1, setNewLine1] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newState, setNewState] = useState('')
  const [newPin, setNewPin] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('express')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [upiId, setUpiId] = useState('')
  const [orderNotes, setOrderNotes] = useState('')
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

  const localTotals = calculateCartTotals(items, couponCode, serverTotals)
  const subtotal = checkoutCalc?.subtotal ?? localTotals.subtotal
  const discount = checkoutCalc?.discount ?? localTotals.discount
  const isFreeShipping = subtotal >= freeShippingThreshold
  const extraShipping =
    checkoutCalc?.shipping ?? (isFreeShipping ? 0 : deliveryMethod === 'express' ? 149 : 99)
  const tax = checkoutCalc?.tax ?? Math.round(Math.max(0, subtotal - discount) * 0.18)
  const finalTotal = checkoutCalc?.total ?? Math.max(0, subtotal - discount + extraShipping + tax)

  const selectedAddress: Address | null =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null

  useEffect(() => {
    if (user && items.length > 0) {
      dispatch(
        calculateCheckoutThunk({
          address_id: selectedAddress?.id || undefined,
          coupon_code: couponCode || undefined,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
        })
      )
    }
  }, [dispatch, user, items.length, selectedAddress?.id, couponCode, deliveryMethod, paymentMethod])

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

  const handleSendCheckoutOtp = async () => {
    if (!contactName.trim() || !contactEmail.includes('@') || contactPhone.trim().length < 8) {
      toast.error('Please enter valid contact name, email, and phone number')
      return
    }
    setVerifyingOtp(true)
    try {
      const challenge = await dispatch(sendOtpThunk(contactEmail.trim())).unwrap()
      setOtpRequested(true)
      if (challenge.dev_otp) {
        setOtpCode(challenge.dev_otp)
        toast.success(`OTP sent to ${contactEmail} (dev OTP: ${challenge.dev_otp})`)
      } else {
        toast.success(`OTP sent to ${contactEmail}`)
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send OTP'))
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleVerifyCheckoutOtp = async () => {
    if (!otpCode.trim()) {
      toast.error('Please enter the 6-digit OTP')
      return
    }
    setVerifyingOtp(true)
    try {
      await dispatch(
        verifyOtpThunk({
          email: (otpChallenge?.email || contactEmail).trim(),
          otp: otpCode.trim(),
          challenge_id: otpChallenge?.challengeId || '',
        })
      ).unwrap()
      if (contactName.trim() || contactPhone.trim()) {
        await dispatch(
          updateCustomerProfileThunk({
            name: contactName.trim() || undefined,
            phone: contactPhone.trim() || undefined,
          })
        )
      }
      toast.success('Verified! Guest cart synced to your account.')
      setStep(1)
    } catch (err) {
      toast.error(getErrorMessage(err, 'OTP verification failed'))
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleContactNext = async () => {
    if (!contactName.trim() || !contactEmail.includes('@') || contactPhone.trim().length < 8) {
      toast.error('Please enter valid contact name, email, and phone number')
      return
    }
    if (!user) {
      await handleSendCheckoutOtp()
      return
    }
    setStep(1)
  }

  const saveAddressFromForm = async (): Promise<Address | null> => {
    if (!newLine1.trim() || !newCity.trim() || !newState.trim() || !/^\d{6}$/.test(newPin.trim())) {
      return null
    }
    try {
      await dispatch(validateServiceabilityThunk(newPin.trim())).unwrap().catch(() => null)
      const saved = await dispatch(
        addAddressThunk({
          type: 'home',
          name: contactName.trim() || user?.name || 'Rider',
          phone: contactPhone.trim() || user?.phone || '',
          address_line_1: newLine1.trim(),
          city: newCity.trim(),
          state: newState.trim(),
          pincode: newPin.trim(),
          is_default: addresses.length === 0,
        })
      ).unwrap()
      addressDirtyRef.current = true
      setSelectedAddressId(saved.id)
      setNewLine1('')
      setNewCity('')
      setNewState('')
      setNewPin('')
      setShowNewAddr(false)
      return saved
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save delivery address'))
      return null
    }
  }

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLine1.trim() || !newCity.trim() || !newState.trim() || !/^\d{6}$/.test(newPin.trim())) {
      toast.error('Please fill complete address and 6-digit PIN code')
      return
    }
    const saved = await saveAddressFromForm()
    if (saved) toast.success('Delivery address saved & selected')
  }

  const handleAddressNext = async () => {
    if (selectedAddress && !showNewAddr) {
      setStep(2)
      return
    }
    if (newLine1.trim() && newCity.trim() && newState.trim() && /^\d{6}$/.test(newPin.trim())) {
      const saved = await saveAddressFromForm()
      if (saved) setStep(2)
      return
    }
    if (selectedAddress) {
      setStep(2)
      return
    }
    toast.error('Please enter and save a valid delivery address')
  }

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Please sign in via Email OTP before placing your order')
      setStep(0)
      return
    }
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
      const validation = await dispatch(
        validateCheckoutThunk({
          address_id: selectedAddress.id,
          coupon_code: couponCode || undefined,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
        })
      ).unwrap()
      if (!validation.valid) {
        toast.error('Checkout validation failed. Please review your cart and address.')
        return
      }
      const order = await dispatch(
        placeOrderThunk({
          address_id: selectedAddress.id,
          coupon_code: couponCode || undefined,
          delivery_method: deliveryMethod,
          payment_method: paymentMethod,
          notes: orderNotes.trim() || undefined,
        })
      ).unwrap()

      if (paymentMethod === 'cod') {
        await dispatch(initiateCodPaymentThunk(order.id)).catch(() => null)
      }

      toast.success('Order placed successfully!')
      router.push(`/order-confirmation?orderId=${encodeURIComponent(order.id)}`)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to place order'))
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
                  <h2 className="font-heading text-xl font-bold uppercase">
                    1. Contact Information {user ? '(Signed In)' : '& Verification'}
                  </h2>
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
                      disabled={Boolean(user)}
                      onChange={(e) => {
                        contactDirtyRef.current = true
                        setContactEmail(e.target.value)
                      }}
                      className="input disabled:opacity-60"
                    />
                  </div>

                  {!user && otpRequested && (
                    <div className="rounded-button border border-primary/30 bg-primary/5 p-4 space-y-3">
                      <p className="text-xs text-text-secondary">
                        Enter the 6-digit OTP sent to <strong>{contactEmail}</strong> to continue and preserve your cart.
                        {otpChallenge?.devOtp && (
                          <span className="ml-2 font-mono text-primary">
                            (Dev OTP: <strong>{otpChallenge.devOtp}</strong>)
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <div className="relative flex-1 min-w-[180px]">
                          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                          <input
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="6-digit OTP"
                            maxLength={8}
                            className="input pl-9 tracking-widest"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={verifyingOtp}
                          onClick={handleVerifyCheckoutOtp}
                          className="btn-primary px-5"
                        >
                          {verifyingOtp ? 'Verifying...' : 'Verify & Continue'}
                        </button>
                      </div>
                    </div>
                  )}

                  {(!otpRequested || Boolean(user)) && (
                    <button
                      type="button"
                      disabled={verifyingOtp}
                      onClick={handleContactNext}
                      className="btn-primary"
                    >
                      {user
                        ? 'Continue to Address'
                        : verifyingOtp
                        ? 'Sending OTP...'
                        : 'Verify Email via OTP & Continue'}
                    </button>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-xl font-bold uppercase">2. Delivery Address</h2>
                    <button
                      type="button"
                      onClick={() => setShowNewAddr(!showNewAddr)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add New Address
                    </button>
                  </div>

                  {showNewAddr && (
                    <form
                      onSubmit={handleSaveNewAddress}
                      className="grid grid-cols-1 gap-3 rounded-button border border-border bg-light p-4 sm:grid-cols-2"
                    >
                      <input
                        required
                        placeholder="Address Line 1"
                        value={newLine1}
                        onChange={(e) => setNewLine1(e.target.value)}
                        className="input sm:col-span-2"
                      />
                      <input
                        required
                        placeholder="City"
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        className="input"
                      />
                      <input
                        required
                        placeholder="State"
                        value={newState}
                        onChange={(e) => setNewState(e.target.value)}
                        className="input"
                      />
                      <input
                        required
                        maxLength={6}
                        placeholder="6-digit PIN Code"
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        className="input"
                      />
                      <button type="submit" className="btn-primary">
                        Save Address
                      </button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => (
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
                        <p className="text-xs text-text-secondary">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(0)} className="btn-outline">
                      Back
                    </button>
                    <button type="button" onClick={handleAddressNext} className="btn-primary">
                      Continue to Delivery
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">3. Delivery Method</h2>
                  <div className="space-y-3">
                    <label
                      className={`flex cursor-pointer items-center justify-between rounded-card border-2 p-4 ${
                        deliveryMethod === 'express' ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <input
                        type="radio"
                        name="del"
                        checked={deliveryMethod === 'express'}
                        onChange={() => setDeliveryMethod('express')}
                        className="sr-only"
                      />
                      <div>
                        <p className="font-semibold text-sm">Express Air Dispatch (1–2 Days)</p>
                        <p className="text-xs text-text-secondary">Priority air-freight dispatch</p>
                      </div>
                      <span className="font-bold text-sm">{isFreeShipping ? 'FREE' : '₹149'}</span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-center justify-between rounded-card border-2 p-4 ${
                        deliveryMethod === 'standard' ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <input
                        type="radio"
                        name="del"
                        checked={deliveryMethod === 'standard'}
                        onChange={() => setDeliveryMethod('standard')}
                        className="sr-only"
                      />
                      <div>
                        <p className="font-semibold text-sm">Standard Surface Shipping (3–5 Days)</p>
                        <p className="text-xs text-text-secondary">Tracked road courier</p>
                      </div>
                      <span className="font-bold text-sm">{isFreeShipping ? 'FREE' : '₹99'}</span>
                    </label>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="btn-outline">
                      Back
                    </button>
                    <button type="button" onClick={() => setStep(3)} className="btn-primary">
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">4. Payment Method</h2>
                  <p className="text-xs text-text-secondary">Select how you would like to complete your order.</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      { id: 'cod', label: 'Cash on Delivery (COD)', icon: Banknote },
                      { id: 'upi', label: 'UPI', icon: Smartphone },
                      { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', icon: Landmark },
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
                    <button type="button" onClick={() => setStep(2)} className="btn-outline">
                      Back
                    </button>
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
                    <p>
                      <strong>Ship to:</strong> {selectedAddress.addressLine1}, {selectedAddress.city},{' '}
                      {selectedAddress.state} - {selectedAddress.pincode}
                    </p>
                    <p><strong>Delivery:</strong> {deliveryMethod.toUpperCase()}</p>
                    <p><strong>Payment:</strong> {paymentMethod.toUpperCase()}</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">
                      Order / Delivery Notes (optional)
                    </label>
                    <input
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Call upon arrival, leave at reception, etc."
                      className="input text-xs"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(3)} className="btn-outline">
                      Back
                    </button>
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
