import Link from 'next/link'
import { Wrench, ArrowLeft, Search } from 'lucide-react'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="container-main flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Wrench className="h-8 w-8" />
        </div>
        <p className="font-heading text-6xl font-extrabold text-primary">404</p>
        <h1 className="mt-2 font-heading text-2xl font-bold uppercase text-text-primary md:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-text-secondary">
          The spare part or page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <Link href="/shop" className="btn-outline">
            <Search className="h-4 w-4" /> Explore Spare Parts
          </Link>
        </div>
      </div>
    </StorefrontShell>
  )
}
