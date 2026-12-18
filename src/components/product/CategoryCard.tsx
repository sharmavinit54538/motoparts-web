import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Category } from '@/types'
import { PRODUCTS } from '@/data/products'

export function CategoryCard({ category }: { category: Category }) {
  const actualCount = PRODUCTS.filter((p) => {
    if (category.id === 'genuine-oem') return p.isOEM
    if (category.id === 'aftermarket-parts') return !p.isOEM
    if (category.id === 'oil-filters') return p.categoryId === 'engine-parts' || p.name.toLowerCase().includes('oil filter')
    if (category.id === 'spark-plugs') return p.name.toLowerCase().includes('spark plug') || p.categoryId === 'electrical-parts'
    if (category.id === 'cables-controls') return p.categoryId === 'clutch-parts' || p.categoryId === 'brake-parts'
    if (category.id === 'mirrors') return p.name.toLowerCase().includes('mirror') || p.categoryId === 'riding-accessories'
    return p.categoryId === category.id
  }).length
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="card group flex flex-col overflow-hidden border border-border bg-light-white"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-light">
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 18vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-dark/10 to-transparent" />
        <span className="absolute bottom-2.5 left-3 rounded bg-dark/80 px-2 py-0.5 text-[11px] font-medium text-white">
          {actualCount} {actualCount === 1 ? 'Part' : 'Parts'}
        </span>
      </div>
      <div className="flex items-center justify-between p-3">
        <h3 className="font-heading text-base font-semibold text-text-primary group-hover:text-primary transition-colors">
          {category.name}
        </h3>
        <ArrowRight className="h-4 w-4 text-text-secondary transition-transform group-hover:translate-x-1 group-hover:text-primary" />
      </div>
    </Link>
  )
}
