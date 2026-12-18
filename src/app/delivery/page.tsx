'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Truck,
  PackageCheck,
  MapPin,
  Phone,
  LogOut,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { deliveryLoginThunk, logoutThunk } from '@/redux/slices/authSlice'
import {
  completeDeliveryThunk,
  confirmCodCollectionThunk,
  confirmPickupThunk,
  fetchAssignedOrdersThunk,
  fetchDeliveryHistoryThunk,
  fetchSettlementsThunk,
  markOutForDeliveryThunk,
  reportFailedDeliveryThunk,
  uploadDeliveryProofThunk,
} from '@/redux/slices/deliverySlice'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function DeliveryPartnerPortalPage() {
  const dispatch = useAppDispatch()
  const { user, isLoaded } = useAppSelector((s) => s.auth)
  const { assignedOrders, history, settlements, loading } = useAppSelector((s) => s.delivery)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [tab, setTab] = useState<'assigned' | 'history' | 'settlements'>('assigned')

  const [activeDeliverId, setActiveDeliverId] = useState<string | null>(null)
  const [otpInput, setOtpInput] = useState('')
  const [codCollected, setCodCollected] = useState(true)
  const [codAmount, setCodAmount] = useState('')
  const [proofUrls, setProofUrls] = useState<string[]>([])
  const [deliverNotes, setDeliverNotes] = useState('')

  const [activeFailId, setActiveFailId] = useState<string | null>(null)
  const [failReason, setFailReason] = useState('customer_unavailable')
  const [failDetail, setFailDetail] = useState('')
  const [busy, setBusy] = useState(false)

  const isPartner = user?.role === 'delivery'

  const loadAll = () => {
    dispatch(fetchAssignedOrdersThunk(undefined))
    dispatch(fetchDeliveryHistoryThunk())
    dispatch(fetchSettlementsThunk())
  }

  useEffect(() => {
    if (isPartner) {
      loadAll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPartner])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setSigningIn(true)
    try {
      await dispatch(deliveryLoginThunk({ email: email.trim(), password })).unwrap()
      toast.success('Signed in to Delivery Partner Portal')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid delivery partner credentials'))
    } finally {
      setSigningIn(false)
    }
  }

  const handleUploadProof = async (orderId: string, file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      const uploaded = await dispatch(
        uploadDeliveryProofThunk({ orderId, file, proof_type: 'photo' })
      ).unwrap()
      setProofUrls((prev) => [...prev, uploaded.url])
      toast.success('Delivery proof uploaded')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not upload proof'))
    } finally {
      setBusy(false)
    }
  }

  const handleCompleteDelivery = async (orderId: string, defaultCodAmount: number, isCod: boolean) => {
    if (!otpInput.trim()) {
      toast.error('Enter the 6-digit delivery OTP from the customer')
      return
    }
    setBusy(true)
    try {
      const collectedVal = isCod ? Number(codAmount || defaultCodAmount) : undefined
      if (isCod && codCollected && collectedVal && collectedVal > 0) {
        await dispatch(
          confirmCodCollectionThunk({ orderId, collected_amount: collectedVal })
        ).catch(() => null)
      }
      await dispatch(
        completeDeliveryThunk({
          orderId,
          otp: otpInput.trim(),
          cod_collected: isCod ? codCollected : false,
          collected_amount: isCod && codCollected ? collectedVal : undefined,
          proof_images: proofUrls.length > 0 ? proofUrls : undefined,
          notes: deliverNotes.trim() || undefined,
        })
      ).unwrap()
      toast.success('Delivery completed!')
      setActiveDeliverId(null)
      setOtpInput('')
      setProofUrls([])
      setDeliverNotes('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to complete delivery'))
    } finally {
      setBusy(false)
    }
  }

  const handleFailDelivery = async (orderId: string) => {
    setBusy(true)
    try {
      await dispatch(
        reportFailedDeliveryThunk({
          orderId,
          reason: failReason,
          reason_detail: failDetail.trim() || undefined,
          reschedule_requested: true,
        })
      ).unwrap()
      toast.success('Delivery attempt reported')
      setActiveFailId(null)
      setFailDetail('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit failure report'))
    } finally {
      setBusy(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light text-sm text-text-secondary">
        Loading Delivery Partner Portal...
      </div>
    )
  }

  if (!isPartner) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark px-4 text-white">
        <div className="w-full max-w-md rounded-card border border-dark-tertiary bg-dark-secondary p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-button bg-primary text-white">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold uppercase">Delivery Partner</h1>
              <p className="text-xs text-text-secondary">Sign in to view your route &amp; deliveries</p>
            </div>
          </div>

          {user && (
            <div className="mb-4 rounded-button bg-dark p-3 text-xs text-text-secondary">
              Currently signed in as <strong>{user.email}</strong> ({user.role}).
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="delivery@motoparts.com"
              className="w-full rounded-button border border-dark-tertiary bg-dark px-3.5 py-2.5 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-button border border-dark-tertiary bg-dark px-3.5 py-2.5 text-sm text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
            <button type="submit" disabled={signingIn} className="btn-primary w-full py-2.5">
              {signingIn ? 'Signing in...' : 'Sign In as Delivery Partner'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-text-secondary">
            <Link href="/" className="hover:text-white">
              ← Return to MOTOPARTS Storefront
            </Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-light">
      <header className="border-b border-border bg-dark text-white">
        <div className="container-main flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-button bg-primary text-white">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold uppercase">
                Delivery Partner · {user.name}
              </h1>
              <p className="text-xs text-text-secondary">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              className="rounded-button border border-dark-tertiary bg-dark-secondary px-3 py-1.5 text-xs text-white hover:border-primary"
            >
              <RefreshCw className="inline h-3.5 w-3.5 mr-1" /> Refresh
            </button>
            <Link href="/" className="rounded-button border border-dark-tertiary px-3 py-1.5 text-xs text-white hover:border-primary">
              Storefront
            </Link>
            <button
              type="button"
              onClick={() => dispatch(logoutThunk())}
              className="rounded-button bg-error/20 px-3 py-1.5 text-xs font-medium text-error hover:bg-error/30"
            >
              <LogOut className="inline h-3.5 w-3.5 mr-1" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container-main py-8 space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'assigned', label: `Active Orders (${assignedOrders.length})` },
            { id: 'history', label: `History (${history.length})` },
            { id: 'settlements', label: `Cash Settlements (${settlements.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`rounded-button px-4 py-2 text-xs font-semibold transition ${
                tab === item.id ? 'bg-primary text-white' : 'border border-border bg-light-white text-text-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'assigned' && (
          <div className="space-y-4">
            {loading && assignedOrders.length === 0 ? (
              <div className="rounded-card border border-border bg-light-white p-8 text-center text-sm text-text-secondary">
                Loading assigned orders...
              </div>
            ) : assignedOrders.length === 0 ? (
              <div className="rounded-card border border-border bg-light-white p-8 text-center text-sm text-text-secondary">
                No active deliveries assigned to you right now.
              </div>
            ) : (
              assignedOrders.map((a) => {
                const isDeliverOpen = activeDeliverId === a.order_id
                const isFailOpen = activeFailId === a.order_id
                const isCod = a.payment_method === 'cod'
                return (
                  <div key={a.assignment_id} className="card border border-border p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-primary">{a.order_number}</span>
                          <span className="badge-info uppercase">{a.order_status.replace(/_/g, ' ')}</span>
                          <span className="badge bg-dark text-white uppercase">{a.payment_method}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-text-primary">{a.customer.name}</p>
                        <p className="text-xs text-text-secondary flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {a.customer.phone}
                        </p>
                        {a.shipping_address && (
                          <p className="mt-1 text-xs text-text-secondary flex items-start gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                            <span>
                              {a.shipping_address.address_line_1}, {a.shipping_address.city},{' '}
                              {a.shipping_address.state} - {a.shipping_address.pincode}
                            </span>
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-text-primary">{formatCurrency(a.total_amount)}</p>
                        {isCod && (
                          <p className="text-xs font-semibold text-primary">
                            COD Due: {formatCurrency(a.cod_amount)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                      {!a.pickup_confirmed_at && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            try {
                              await dispatch(confirmPickupThunk({ orderId: a.order_id })).unwrap()
                              toast.success('Pickup confirmed')
                            } catch (err) {
                              toast.error(getErrorMessage(err, 'Pickup action failed'))
                            }
                          }}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <PackageCheck className="h-3.5 w-3.5" /> Confirm Pickup
                        </button>
                      )}
                      {a.pickup_confirmed_at && !a.out_for_delivery_at && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            try {
                              await dispatch(markOutForDeliveryThunk(a.order_id)).unwrap()
                              toast.success('Marked out for delivery & customer OTP sent')
                            } catch (err) {
                              toast.error(getErrorMessage(err, 'Could not mark out for delivery'))
                            }
                          }}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          Mark Out For Delivery
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDeliverId(isDeliverOpen ? null : a.order_id)
                          setActiveFailId(null)
                          setCodAmount(String(a.cod_amount || a.total_amount))
                        }}
                        className="btn-outline text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Complete Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveFailId(isFailOpen ? null : a.order_id)
                          setActiveDeliverId(null)
                        }}
                        className="btn-outline border-error/40 text-error text-xs"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" /> Report Failed
                      </button>
                    </div>

                    {isDeliverOpen && (
                      <div className="rounded-button border border-border bg-light p-4 space-y-3 text-xs">
                        <h3 className="font-bold text-text-primary">Verify OTP &amp; Complete Delivery</h3>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            placeholder="Customer 6-digit Delivery OTP"
                            className="input text-xs"
                          />
                          {isCod && (
                            <input
                              type="number"
                              value={codAmount}
                              onChange={(e) => setCodAmount(e.target.value)}
                              placeholder="COD Amount Collected"
                              className="input text-xs"
                            />
                          )}
                        </div>
                        {isCod && (
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={codCollected}
                              onChange={(e) => setCodCollected(e.target.checked)}
                              className="accent-primary"
                            />
                            <span>Cash on Delivery collected from customer</span>
                          </label>
                        )}
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-button border border-border bg-light-white px-3 py-1.5 hover:border-primary">
                            <Upload className="h-3.5 w-3.5 text-primary" />
                            <span>Upload Proof Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleUploadProof(a.order_id, e.target.files?.[0])}
                            />
                          </label>
                          {proofUrls.length > 0 && (
                            <span className="text-success">{proofUrls.length} proof file(s) uploaded</span>
                          )}
                        </div>
                        <input
                          value={deliverNotes}
                          onChange={(e) => setDeliverNotes(e.target.value)}
                          placeholder="Delivery notes (optional)"
                          className="input text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleCompleteDelivery(a.order_id, a.cod_amount || a.total_amount, isCod)}
                          className="btn-primary text-xs"
                        >
                          {busy ? 'Submitting...' : 'Confirm & Complete Delivery'}
                        </button>
                      </div>
                    )}

                    {isFailOpen && (
                      <div className="rounded-button border border-error/30 bg-error/5 p-4 space-y-3 text-xs">
                        <h3 className="font-bold text-error">Report Failed Delivery</h3>
                        <select
                          value={failReason}
                          onChange={(e) => setFailReason(e.target.value)}
                          className="input text-xs"
                        >
                          <option value="customer_unavailable">Customer Unavailable</option>
                          <option value="address_incorrect">Address Incorrect / Incomplete</option>
                          <option value="customer_refused">Customer Refused Package</option>
                          <option value="cod_cash_unavailable">COD Cash Unavailable</option>
                          <option value="reschedule_requested">Reschedule Requested</option>
                          <option value="other">Other</option>
                        </select>
                        <input
                          value={failDetail}
                          onChange={(e) => setFailDetail(e.target.value)}
                          placeholder="Failure details / remarks..."
                          className="input text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleFailDelivery(a.order_id)}
                          className="btn bg-error text-white text-xs px-4 py-2"
                        >
                          Submit Failed Report
                        </button>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="rounded-card border border-border bg-light-white p-8 text-center text-sm text-text-secondary">
                No completed deliveries yet.
              </div>
            ) : (
              history.map((h) => (
                <div key={h.assignment_id} className="card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-primary">{h.order_number}</p>
                    <p className="text-sm font-medium">{h.customer.name} · {h.shipping_address?.city}</p>
                    <p className="text-xs text-text-secondary">
                      Status: {h.order_status.replace(/_/g, ' ')} ·{' '}
                      {h.delivered_at ? formatDate(h.delivered_at) : formatDate(h.assigned_at)}
                    </p>
                  </div>
                  <span className="font-bold text-sm">{formatCurrency(h.total_amount)}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settlements' && (
          <div className="space-y-3">
            {settlements.length === 0 ? (
              <div className="rounded-card border border-border bg-light-white p-8 text-center text-sm text-text-secondary">
                No COD cash settlements recorded yet.
              </div>
            ) : (
              settlements.map((s) => (
                <div key={s.id} className="card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-mono text-xs font-bold">{s.settlement_number}</p>
                      <p className="text-xs text-text-secondary">
                        Collected: {formatCurrency(s.total_collected)} · Status:{' '}
                        <span className="uppercase font-semibold">{s.status}</span>
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-sm">{formatCurrency(s.net_amount)}</span>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}
