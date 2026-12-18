'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { KeyRound, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  resendOtpThunk,
  sendOtpThunk,
  updateCustomerProfileThunk,
  verifyOtpThunk,
} from '@/redux/slices/authSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function RegisterPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const otpChallenge = useAppSelector((s) => s.auth.otpChallenge)

  const [step, setStep] = useState<'details' | 'otp'>('details')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.includes('@')) {
      toast.error('Please enter your full name and valid email')
      return
    }
    setSubmitting(true)
    try {
      const res = await dispatch(sendOtpThunk(email.trim())).unwrap()
      setStep('otp')
      if (res.dev_otp) {
        setOtp(res.dev_otp)
        toast.success(`Verification OTP sent (dev OTP: ${res.dev_otp})`)
      } else {
        toast.success('6-digit OTP sent to your email')
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not start registration'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyAndFinish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp.trim()) {
      toast.error('Please enter the verification OTP')
      return
    }
    setSubmitting(true)
    try {
      await dispatch(
        verifyOtpThunk({
          email: (otpChallenge?.email || email).trim(),
          otp: otp.trim(),
          challenge_id: otpChallenge?.challengeId || '',
        })
      ).unwrap()
      if (name.trim() || phone.trim()) {
        await dispatch(
          updateCustomerProfileThunk({
            name: name.trim() || undefined,
            phone: phone.trim() || undefined,
          })
        )
      }
      toast.success('Account ready! Welcome to MOTOPARTS.')
      router.push('/account')
    } catch (err) {
      toast.error(getErrorMessage(err, 'OTP verification failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
            Create Rider Account
          </h1>
          <p className="mt-1 text-xs text-text-secondary">
            Register quickly via Email OTP — no password required.
          </p>

          {step === 'details' ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="you@domain.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Phone Number (optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input"
                  placeholder="+91 98XXX XXXXX"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? 'Sending OTP...' : 'Continue with Email OTP'} <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndFinish} className="mt-5 space-y-4">
              <div className="rounded-button bg-light p-3 text-xs text-text-secondary">
                OTP sent to <strong className="text-text-primary">{email}</strong>
                {otpChallenge?.devOtp && (
                  <p className="mt-1 font-mono text-[11px] text-primary">
                    Dev OTP: <strong>{otpChallenge.devOtp}</strong>
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">6-Digit OTP</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <input
                    required
                    maxLength={8}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="input pl-9 tracking-widest"
                    placeholder="Enter OTP"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Verify & Create Account'}
              </button>
              <div className="flex justify-between text-xs">
                <button type="button" onClick={() => setStep('details')} className="text-text-secondary hover:underline">
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(resendOtpThunk({ email: email.trim(), challenge_id: otpChallenge?.challengeId || '' }))}
                  className="text-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-text-secondary">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </StorefrontShell>
  )
}
