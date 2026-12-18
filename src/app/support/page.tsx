import Link from 'next/link'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { fetchServerPublicSettings } from '@/lib/api/server-catalog'

export const dynamic = 'force-dynamic'

export default async function SupportPage() {
  const settings = await fetchServerPublicSettings()

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12">
        <Breadcrumb items={[{ label: 'Help Center & Support' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          Rider Support &amp; Help Center
        </h1>
        <p className="mt-1 mb-8 text-sm text-text-secondary">
          Need help verifying OEM part fitment or tracking a shipment? Reach {settings.storeName} at{' '}
          <a href={`mailto:${settings.supportEmail}`} className="text-primary hover:underline">
            {settings.supportEmail}
          </a>{' '}
          or call {settings.supportPhone}.
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="card border border-border p-5">
            <h2 className="font-heading text-lg font-bold">Fitment Verification</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Share your bike VIN or model year with our mechanics at {settings.supportEmail} or via our{' '}
              <Link href="/contact" className="text-primary hover:underline">contact form</Link>.
            </p>
          </div>
          <div className="card border border-border p-5">
            <h2 className="font-heading text-lg font-bold">10-Day Easy Returns</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Unused parts in original packaging qualify for free reverse pickup from your order page.
            </p>
          </div>
          <div className="card border border-border p-5">
            <h2 className="font-heading text-lg font-bold">Warranty Claims</h2>
            <p className="mt-1 text-xs text-text-secondary">
              All OEM and performance parts carry manufacturer-backed warranty.
            </p>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
