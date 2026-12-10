import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function AboutPage() {
  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12 max-w-4xl">
        <Breadcrumb items={[{ label: 'About MOTOPARTS' }]} />
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          About MOTOPARTS
        </h1>
        <p className="mt-4 text-base text-text-secondary leading-relaxed">
          MOTOPARTS is built for riders, workshops, and enthusiasts across India who demand genuine OEM spare parts and race-proven aftermarket upgrades without guesswork. With 4 regional distribution hubs and an exact-fitment motorcycle database, we deliver the right part for your machine—fast.
        </p>
      </div>
    </StorefrontShell>
  )
}
