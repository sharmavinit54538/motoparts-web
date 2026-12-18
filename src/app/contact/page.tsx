'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Could not submit inquiry')
        return
      }
      toast.success(data.message || 'Message received! Our rider support team will reply shortly.')
      setName('')
      setEmail('')
      setMessage('')
    } catch {
      toast.error('Network error while sending message')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12 max-w-2xl">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">Contact Us</h1>
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-card border border-border bg-light-white p-6"
        >
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="input"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="input"
          />
          <textarea
            required
            minLength={5}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="input"
          />
          <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </StorefrontShell>
  )
}
