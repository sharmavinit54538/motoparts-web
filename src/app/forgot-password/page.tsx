'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', email }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Could not send verification code')
        return
      }
      toast.success(data.message || 'Verification code generated')
      setStep('otp')
    } catch {
      toast.error('Network error while requesting verification code')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset', email, otp, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Verification failed')
        return
      }
      toast.success(data.message || 'Password updated successfully')
      router.push('/login')
    } catch {
      toast.error('Network error while resetting password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
            {step === 'email' ? 'Reset Password' : 'Verify & Set Password'}
          </h1>
          <p className="mt-1 text-xs text-text-secondary">
            {step === 'email'
              ? 'Enter your registered email address to receive a verification code.'
              : `Enter the 6-digit verification code sent for ${email} and choose a new password.`}
          </p>

          {step === 'email' ? (
            <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                className="input"
              />
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                {submitting ? 'Generating Code...' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-5 space-y-4">
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit verification code"
                className="input tracking-widest"
              />
              <input
                type="password"
                minLength={6}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (minimum 6 characters)"
                className="input"
              />
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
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
