'use client'

import { useState } from 'react'
import Image from 'next/image'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { PRODUCTS } from '@/data/products'
import { ProductCard } from '@/components/product/ProductCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

const ZONES = [
  { id: 'engine-parts', label: 'Engine', x: '48%', y: '56%' },
  { id: 'brake-parts', label: 'Braking System', x: '24%', y: '68%' },
  { id: 'suspension', label: 'Suspension', x: '31%', y: '38%' },
  { id: 'chain-sprocket', label: 'Transmission', x: '68%', y: '66%' },
  { id: 'electrical-parts', label: 'Electrical System', x: '52%', y: '34%' },
  { id: 'fuel-system', label: 'Fuel System', x: '46%', y: '28%' },
  { id: 'exhaust-system', label: 'Exhaust', x: '72%', y: '54%' },
  { id: 'body-parts', label: 'Body', x: '62%', y: '32%' },
  { id: 'tyres-wheels', label: 'Wheels & Tyres', x: '78%', y: '68%' },
]

export default function PartsExplorerPage() {
  const [activeZone, setActiveZone] = useState('engine-parts')
  const [diagramSrc, setDiagramSrc] = useState(
    'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1200&h=750&fit=crop'
  )
  const zoneInfo = ZONES.find((z) => z.id === activeZone) || ZONES[0]
  const matchingProducts = PRODUCTS.filter((p) => p.categoryId === activeZone).slice(0, 8)

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10">
        <Breadcrumb items={[{ label: 'Interactive Parts Explorer' }]} />
        <div className="mb-6">
          <h1 className="font-heading text-3xl font-bold uppercase text-text-primary">
            Interactive Bike Parts Explorer
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Select any component hotspot on the motorcycle diagram to inspect compatible spare parts. (Illustrative discovery map)
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-dark-tertiary bg-dark">
              <Image
                src={diagramSrc}
                alt="Interactive motorcycle parts diagram"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                onError={() => setDiagramSrc('/images/engine.svg')}
                className="object-cover opacity-70"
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
                Showing top parts for the selected motorcycle zone.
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
    </StorefrontShell>
  )
}
