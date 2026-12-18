'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function RegisterPage() {
  const router = useRouter()
  const register = useAuthStore((s) => s.register)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setSubmitting(true)
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    })
    setSubmitting(false)
    if (!res.ok) {
      toast.error(res.error || 'Could not create account')
      return
    }
    toast.success('Account created! Welcome to MOTOPARTS.')
    router.push('/account')
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">Create Account</h1>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Full Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Your full name" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@domain.com" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Phone Number (optional)</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+91 98XXX XXXXX" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Minimum 6 characters"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
              {submitting ? 'Creating Account...' : 'Register'}
            </button>
            <p className="text-center text-xs text-text-secondary">
              Already have an account? <Link href="/login" className="text-primary hover:underline">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </StorefrontShell>
  )
}
