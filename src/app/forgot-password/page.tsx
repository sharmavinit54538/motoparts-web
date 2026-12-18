'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch } from '@/redux/hooks'
import { forgotPasswordThunk } from '@/redux/slices/authSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function ForgotPasswordPage() {
  const dispatch = useAppDispatch()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'delivery'>('admin')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await dispatch(forgotPasswordThunk({ email: email.trim(), role })).unwrap()
      setSubmitted(true)
      toast.success('If the account exists, reset instructions have been sent.')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not request password reset'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
            Reset Staff Password
          </h1>
          <p className="mt-1 text-xs text-text-secondary">
            Admin &amp; delivery partner accounts can request a password reset token. Customer accounts use passwordless Email OTP on Sign In.
          </p>

          {!submitted ? (
            <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Account Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'admin' | 'delivery')}
                  className="input"
                >
                  <option value="admin">Admin</option>
                  <option value="delivery">Delivery Partner</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">Registered Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter registered staff email"
                  className="input"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? 'Sending Reset Request...' : 'Send Reset Token'}
              </button>
            </form>
          ) : (
            <div className="mt-5 space-y-4 rounded-button bg-light p-4 text-xs text-text-secondary">
              <p>
                Check the email inbox or backend logs for the password reset token for{' '}
                <strong className="text-text-primary">{email}</strong>.
              </p>
              <Link href="/reset-password" className="btn-primary w-full justify-center">
                Enter Reset Token
              </Link>
            </div>
          )}

          <p className="mt-4 text-center text-xs">
            <Link href="/login" className="text-primary hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </StorefrontShell>
  )
}
