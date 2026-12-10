import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { EmptyState } from '@/components/ui/EmptyState'

export default function ReturnsPage() {
  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Account', href: '/account' }, { label: 'Returns & Refunds' }]} />
        <h1 className="mb-6 font-heading text-3xl font-bold uppercase text-text-primary">
          Returns &amp; Refunds
        </h1>
        <EmptyState
          title="No active return requests"
          description="You can initiate a return within 10 days of delivery from any order details page."
          actionLabel="View My Orders"
          actionHref="/account/orders"
        />
      </div>
    </StorefrontShell>
  )
}
