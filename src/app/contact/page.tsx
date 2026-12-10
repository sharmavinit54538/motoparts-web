'use client'

import { toast } from 'sonner'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function ContactPage() {
  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12 max-w-2xl">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">Contact Us</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            toast.success('Message received! Our rider support team will reply shortly.')
          }}
          className="mt-6 space-y-4 rounded-card border border-border bg-light-white p-6"
        >
          <input required placeholder="Your Name" className="input" />
          <input required type="email" placeholder="Email Address" className="input" />
          <textarea required rows={4} placeholder="How can we help?" className="input" />
          <button type="submit" className="btn-primary">Send Message</button>
        </form>
      </div>
    </StorefrontShell>
  )
}
