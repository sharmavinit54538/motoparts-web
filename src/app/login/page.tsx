'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, Lock, KeyRound, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  adminLoginThunk,
  deliveryLoginThunk,
  resendOtpThunk,
  sendOtpThunk,
  verifyOtpThunk,
} from '@/redux/slices/authSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useAppDispatch()
  const otpChallenge = useAppSelector((s) => s.auth.otpChallenge)

  const [mode, setMode] = useState<'customer' | 'staff'>('customer')
  const [staffRole, setStaffRole] = useState<'admin' | 'delivery'>('admin')

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  const redirectTarget = searchParams.get('redirect')

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanEmail = email.trim()
    if (!cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }
    setSubmitting(true)
    try {
      const challenge = await dispatch(sendOtpThunk(cleanEmail)).unwrap()
      setOtpSent(true)
      if (challenge.dev_otp) {
        setOtp(challenge.dev_otp)
        toast.success(`Verification OTP sent (dev OTP: ${challenge.dev_otp})`)
      } else {
        toast.success('6-digit OTP sent to your email')
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send OTP'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp.trim()) {
      toast.error('Please enter the verification OTP')
      return
    }
    setSubmitting(true)
    try {
      const res = await dispatch(
        verifyOtpThunk({
          email: (otpChallenge?.email || email).trim(),
          otp: otp.trim(),
          challenge_id: otpChallenge?.challengeId || '',
        })
      ).unwrap()
      toast.success(`Welcome back, ${res.stored.user?.name || 'Rider'}!`)
      router.push(redirectTarget || '/account')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired OTP'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    const cleanEmail = (otpChallenge?.email || email).trim()
    if (!cleanEmail) return
    setResending(true)
    try {
      const res = await dispatch(
        resendOtpThunk({
          email: cleanEmail,
          challenge_id: otpChallenge?.challengeId || '',
        })
      ).unwrap()
      if (res.dev_otp) {
        setOtp(res.dev_otp)
        toast.success(`OTP resent (dev OTP: ${res.dev_otp})`)
      } else {
        toast.success('New OTP sent to your email')
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not resend OTP yet'))
    } finally {
      setResending(false)
    }
  }

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@') || !password) {
      toast.error('Please enter your email and password')
      return
    }
    setSubmitting(true)
    try {
      if (staffRole === 'admin') {
        const res = await dispatch(adminLoginThunk({ email: email.trim(), password })).unwrap()
        toast.success(`Welcome back, ${res.user?.name || 'Admin'}!`)
        router.push(redirectTarget || '/admin')
      } else {
        const res = await dispatch(deliveryLoginThunk({ email: email.trim(), password })).unwrap()
        toast.success(`Welcome back, ${res.user?.name || 'Partner'}!`)
        router.push(redirectTarget || '/delivery')
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Sign in failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-main py-14">
      <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
        <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">Sign In</h1>
        <p className="mt-1 text-xs text-text-secondary">
          Access your orders, saved addresses, wishlist, and garage bikes.
        </p>

        <div className="mt-5 grid grid-cols-2 rounded-button border border-border bg-light p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('customer')}
            className={`rounded px-3 py-2 transition ${
              mode === 'customer' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Rider (Email OTP)
          </button>
          <button
            type="button"
            onClick={() => setMode('staff')}
            className={`rounded px-3 py-2 transition ${
              mode === 'staff' ? 'bg-dark text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Admin / Delivery
          </button>
        </div>

        {mode === 'customer' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="input pl-9"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-text-secondary">
                  Passwordless instant login — we&apos;ll send a 6-digit verification code to your email.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? 'Sending OTP...' : 'Send Verification OTP'} <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div className="rounded-button bg-light p-3 text-xs text-text-secondary">
                Verification code sent to <strong className="text-text-primary">{otpChallenge?.email || email}</strong>
                {otpChallenge?.devOtp && (
                  <p className="mt-1 font-mono text-[11px] text-primary">
                    Dev OTP: <strong>{otpChallenge.devOtp}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <input
                    type="text"
                    required
                    maxLength={8}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                    className="input pl-9 tracking-widest"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Verify & Sign In'} <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtp('')
                  }}
                  className="text-text-secondary hover:text-text-primary hover:underline"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" /> {resending ? 'Resending...' : 'Resend OTP'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleStaffLogin} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setStaffRole('admin')}
                className={`flex items-center justify-center gap-1.5 rounded-button border py-2 font-medium ${
                  staffRole === 'admin'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-text-secondary'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Admin Console
              </button>
              <button
                type="button"
                onClick={() => setStaffRole('delivery')}
                className={`flex items-center justify-center gap-1.5 rounded-button border py-2 font-medium ${
                  staffRole === 'delivery'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-text-secondary'
                }`}
              >
                Delivery Partner
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={staffRole === 'admin' ? 'admin@motoparts.com' : 'delivery@motoparts.com'}
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-xs font-medium text-text-secondary">Password</label>
                <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : `Sign In as ${staffRole === 'admin' ? 'Admin' : 'Delivery Partner'}`}{' '}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-text-secondary">
          New to MOTOPARTS?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="container-main py-14 text-center text-sm text-text-secondary">Loading...</div>}>
        <LoginFormContent />
      </Suspense>
    </StorefrontShell>
  )
}
