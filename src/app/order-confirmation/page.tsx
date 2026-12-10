import Link from 'next/link'
import { CheckCircle2, Package, ArrowRight } from 'lucide-react'
import { StorefrontShell } from '@/components/layout/StorefrontShell'

export default function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: { orderId?: string }
}) {
  const orderId = searchParams.orderId || 'ORD-2026-1042'

  return (
    <StorefrontShell>
      <div className="container-main py-16">
        <div className="mx-auto max-w-lg rounded-card border border-border bg-light-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Thank you for riding with MOTOPARTS. Your order <strong className="text-text-primary">{orderId}</strong> has been confirmed and is being prepared for dispatch.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/account/orders" className="btn-primary">
              <Package className="h-4 w-4" /> Track Order
            </Link>
            <Link href="/shop" className="btn-outline">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  )
}
