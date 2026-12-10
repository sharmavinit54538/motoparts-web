'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
            {step === 'email' ? 'Reset Password' : 'OTP Verification'}
          </h1>
          {step === 'email' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                toast.success('Demo OTP 123456 sent to your email')
                setStep('otp')
              }}
              className="mt-5 space-y-4"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                className="input"
              />
              <button type="submit" className="btn-primary w-full">Send OTP</button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                toast.success('Password reset verified!')
              }}
              className="mt-5 space-y-4"
            >
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="input"
              />
              <button type="submit" className="btn-primary w-full">Verify OTP</button>
            </form>
          )}
          <p className="mt-4 text-center text-xs">
            <Link href="/login" className="text-primary hover:underline">Back to Sign In</Link>
          </p>
        </div>
      </div>
    </StorefrontShell>
  )
}
