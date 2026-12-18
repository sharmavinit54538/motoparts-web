'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Product } from '@/types'
import { matchesCategory } from '@/lib/catalog'
import { useAppSelector } from '@/redux/hooks'
import { ProductCard } from '@/components/product/ProductCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

const ZONES = [
  { id: 'engine-parts', label: 'Engine', keywords: ['engine', 'piston', 'gasket', 'valve', 'clutch'], x: '48%', y: '56%' },
  { id: 'brake-parts', label: 'Braking System', keywords: ['brake', 'pad', 'disc', 'caliper'], x: '24%', y: '68%' },
  { id: 'suspension', label: 'Suspension', keywords: ['suspension', 'fork', 'shock', 'strut'], x: '31%', y: '38%' },
  { id: 'chain-sprocket', label: 'Transmission', keywords: ['chain', 'sprocket', 'transmission', 'drive'], x: '68%', y: '66%' },
  { id: 'electrical-parts', label: 'Electrical System', keywords: ['electrical', 'battery', 'spark', 'ignition', 'led', 'relay'], x: '52%', y: '34%' },
  { id: 'fuel-system', label: 'Fuel System', keywords: ['fuel', 'injector', 'carburetor', 'filter'], x: '46%', y: '28%' },
  { id: 'exhaust-system', label: 'Exhaust', keywords: ['exhaust', 'muffler', 'silencer'], x: '72%', y: '54%' },
  { id: 'body-parts', label: 'Body', keywords: ['body', 'fairing', 'fender', 'mirror', 'visor', 'handlebar'], x: '62%', y: '32%' },
  { id: 'tyres-wheels', label: 'Wheels & Tyres', keywords: ['tyre', 'tire', 'wheel', 'rim', 'bearing'], x: '78%', y: '68%' },
]

export function PartsExplorerClient({ products }: { products: Product[] }) {
  const categories = useAppSelector((s) => s.catalog.categories)
  const [activeZone, setActiveZone] = useState('engine-parts')
  const zoneInfo = ZONES.find((z) => z.id === activeZone) || ZONES[0]
  const slugMatched = products.filter((p) => matchesCategory(p, activeZone, categories))
  const matchingProducts = (
    slugMatched.length > 0
      ? slugMatched
      : products.filter((p) => {
          const text = `${p.categoryName} ${p.name}`.toLowerCase()
          return zoneInfo.keywords.some((kw) => text.includes(kw))
        })
  ).slice(0, 8)

  return (
    <div className="container-main py-8 md:py-10">
      <Breadcrumb items={[{ label: 'Interactive Parts Explorer' }]} />
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
          Interactive Bike Parts Explorer
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Select any component hotspot on the motorcycle schematic to inspect compatible spare parts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-dark-tertiary bg-dark">
            <Image
              src="/images/bike-diagram.svg"
              alt="Interactive motorcycle parts diagram"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                style={{ left: z.x, top: z.y }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold shadow-lg transition ${
                  activeZone === z.id
                    ? 'bg-primary text-white ring-4 ring-primary/30 scale-110'
                    : 'bg-dark/90 text-white hover:bg-primary'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                <span className="hidden sm:inline">{z.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                className={`rounded-button px-3 py-1.5 text-xs font-medium transition ${
                  activeZone === z.id
                    ? 'bg-primary text-white'
                    : 'border border-border bg-light-white text-text-primary hover:border-primary'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-card border border-border bg-light-white p-5">
            <h2 className="font-heading text-xl font-bold uppercase text-text-primary">
              {zoneInfo.label} Components ({matchingProducts.length})
            </h2>
            <p className="mt-1 mb-4 text-xs text-text-secondary">
              Showing live catalog parts for the selected motorcycle zone.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {matchingProducts.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
