'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/useAuthStore'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('aarav.sharma@example.in')
  const [password, setPassword] = useState('••••••••')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    login(email)
    toast.success('Signed in to MOTOPARTS (Demo)')
    router.push('/account')
  }

  return (
    <StorefrontShell>
      <div className="container-main py-14">
        <div className="mx-auto max-w-md rounded-card border border-border bg-light-white p-7 shadow-card">
          <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">Sign In</h1>
          <p className="mt-1 text-xs text-text-secondary">Access your orders, saved addresses, and My Garage.</p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
            </div>
            <div className="flex items-center justify-between text-xs">
              <Link href="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
              <Link href="/register" className="text-text-secondary hover:text-primary">Create account</Link>
            </div>
            <button type="submit" className="btn-primary w-full">Sign In</button>
          </form>
        </div>
      </div>
    </StorefrontShell>
  )
}
