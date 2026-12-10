'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, CreditCard, Smartphone, Landmark, Banknote, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'
import { formatCurrency } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { PaymentMethod } from '@/types'

const STEPS = ['Contact', 'Address', 'Delivery', 'Payment', 'Review']

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotals, clearCart } = useCartStore()
  const { user, addresses, placeOrder } = useAuthStore()

  const [step, setStep] = useState(0)
  const [contactName, setContactName] = useState(user?.name || 'Aarav Sharma')
  const [contactEmail, setContactEmail] = useState(user?.email || 'aarav.sharma@example.in')
  const [contactPhone, setContactPhone] = useState(user?.phone || '+91 98100 12345')
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || '')
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('express')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi')

  const { subtotal, discount, shipping, tax, total } = getTotals()
  const extraShipping = deliveryMethod === 'express' && shipping === 0 ? 0 : deliveryMethod === 'express' ? 149 : shipping
  const finalTotal = subtotal - discount + extraShipping + tax

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0]

  const handlePlaceOrder = () => {
    const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`
    placeOrder({
      id: orderId,
      userId: user?.id || 'guest',
      items: items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.product.name,
        productImage: i.product.images[0],
        brandName: i.product.brandName,
        quantity: i.quantity,
        price: i.product.price,
        total: i.product.price * i.quantity,
      })),
      subtotal,
      discount,
      shipping: extraShipping,
      tax,
      total: finalTotal,
      status: 'confirmed',
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      shippingAddress: selectedAddress,
      billingAddress: selectedAddress,
      trackingNumber: `BD${Math.floor(800000 + Math.random() * 99999)}IN`,
      estimatedDelivery: new Date(Date.now() + 3 * 86400000),
      createdAt: new Date(),
      updatedAt: new Date(),
      timeline: [
        { id: 't1', status: 'pending', title: 'Order Placed', description: 'Order received at MOTOPARTS', timestamp: new Date(), completed: true },
        { id: 't2', status: 'confirmed', title: 'Order Confirmed', description: 'Ready for dispatch', timestamp: new Date(), completed: true },
      ],
    })
    clearCart()
    toast.success('Order placed successfully!')
    router.push(`/order-confirmation?orderId=${orderId}`)
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          Secure Checkout
        </h1>

        {/* Stepper */}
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
                      <input value={contactName} onChange={(e) => setContactName(e.target.value)} className="input" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">Phone Number</label>
                      <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="input" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">Email Address</label>
                    <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="input" />
                  </div>
                  <button type="button" onClick={() => setStep(1)} className="btn-primary">
                    Continue to Address
                  </button>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">2. Delivery Address</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`cursor-pointer rounded-card border-2 p-4 transition ${
                          selectedAddressId === addr.id ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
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
                    <button type="button" onClick={() => setStep(2)} className="btn-primary">Continue to Delivery</button>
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
                        <p className="text-xs text-text-secondary">Priority handling via BlueDart Air</p>
                      </div>
                      <span className="font-bold text-sm">{shipping === 0 ? 'FREE' : '₹149'}</span>
                    </label>
                    <label className={`flex cursor-pointer items-center justify-between rounded-card border-2 p-4 ${deliveryMethod === 'standard' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                      <input type="radio" name="del" checked={deliveryMethod === 'standard'} onChange={() => setDeliveryMethod('standard')} className="sr-only" />
                      <div>
                        <p className="font-semibold text-sm">Standard Surface Shipping (3–5 Days)</p>
                        <p className="text-xs text-text-secondary">Tracked road courier</p>
                      </div>
                      <span className="font-bold text-sm">{shipping === 0 ? 'FREE' : '₹99'}</span>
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
                  <h2 className="font-heading text-xl font-bold uppercase">4. Payment Method (Demo UI)</h2>
                  <p className="text-xs text-text-secondary">Visual demonstration only — no real payment is processed.</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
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
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(2)} className="btn-outline">Back</button>
                    <button type="button" onClick={() => setStep(4)} className="btn-primary">Review Order</button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-heading text-xl font-bold uppercase">5. Review &amp; Confirm</h2>
                  <div className="rounded-button bg-light p-4 text-sm space-y-1">
                    <p><strong>Contact:</strong> {contactName} ({contactPhone})</p>
                    <p><strong>Ship to:</strong> {selectedAddress?.addressLine1}, {selectedAddress?.city} - {selectedAddress?.pincode}</p>
                    <p><strong>Payment:</strong> {paymentMethod.toUpperCase()} (Simulated)</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(3)} className="btn-outline">Back</button>
                    <button type="button" onClick={handlePlaceOrder} className="btn-primary px-8">
                      <ShieldCheck className="h-4 w-4" />
                      Place Order ({formatCurrency(finalTotal)})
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
