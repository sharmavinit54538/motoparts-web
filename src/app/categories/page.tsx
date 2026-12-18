import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CATEGORIES } from '@/data/categories'
import { CategoryCard } from '@/components/product/CategoryCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function CategoriesPage() {
  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12">
        <Breadcrumb items={[{ label: 'All Categories' }]} />
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold uppercase tracking-tight text-text-primary">
            All Spare Part Categories
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {CATEGORIES.length} specialized categories covering engine, braking, electrical, suspension, and touring accessories.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
