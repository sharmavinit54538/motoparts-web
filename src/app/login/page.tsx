'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, KeyRound, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore((s) => s.login)

  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('aarav.sharma@example.in')
  const [otp, setOtp] = useState('')

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }
    toast.success(`Demo OTP 123456 sent to ${email}`)
    setStep('otp')
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.trim().length < 4) {
      toast.error('Please enter the 6-digit OTP (Demo: 123456)')
      return
    }
    login(email)
    toast.success('OTP verified! Signed in to MOTOPARTS')
    router.push('/account')
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
            Customer Sign In
          </h1>
          <p className="mt-1 text-xs text-text-secondary">
            {step === 'email'
              ? 'Enter your email address to receive a one-time password (OTP).'
              : `Enter the 6-digit OTP sent to ${email} (Demo OTP: 123456).`}
          </p>

          {step === 'email' ? (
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
                    placeholder="you@example.in"
                    className="input pl-9"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">
                Send OTP <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">
                  Enter OTP
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="input pl-9 tracking-widest"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">
                Verify &amp; Sign In
              </button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep('email')}
                  className="text-text-secondary hover:text-primary"
                >
                  Change Email
                </button>
                <button
                  type="button"
                  onClick={() => toast.success(`Demo OTP 123456 resent to ${email}`)}
                  className="text-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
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
    </StorefrontShell>
  )
}
