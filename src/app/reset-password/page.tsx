'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch } from '@/redux/hooks'
import { resetPasswordThunk } from '@/redux/slices/authSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dispatch = useAppDispatch()

  const [token, setToken] = useState(searchParams.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setSubmitting(true)
    try {
      await dispatch(
        resetPasswordThunk({
          token: token.trim(),
          password,
          confirm_password: confirmPassword,
        })
      ).unwrap()
      toast.success('Password reset successfully. Please sign in.')
      router.push('/login')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired reset token'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-main py-14">
      <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
        <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
          Set New Password
        </h1>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Reset Token</label>
            <input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="input font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Confirm Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="input"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-60"
          >
            {submitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
        <p className="mt-4 text-center text-xs">
          <Link href="/login" className="text-primary hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="container-main py-14 text-center text-sm text-text-secondary">Loading...</div>}>
        <ResetPasswordContent />
      </Suspense>
    </StorefrontShell>
  )
}
