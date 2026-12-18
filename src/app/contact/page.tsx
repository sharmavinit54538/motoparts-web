'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch } from '@/redux/hooks'
import { submitContactInquiryThunk } from '@/redux/slices/storefrontSlice'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function ContactPage() {
  const dispatch = useAppDispatch()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await dispatch(
        submitContactInquiryThunk({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject: subject.trim() || undefined,
          message: message.trim(),
        })
      ).unwrap()
      toast.success('Inquiry submitted! Our rider support team will reply shortly.')
      setName('')
      setEmail('')
      setPhone('')
      setSubject('')
      setMessage('')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit inquiry'))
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="input"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="input"
            />
          </div>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Part compatibility question)"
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
