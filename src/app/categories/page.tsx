import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { CategoryCard } from '@/components/product/CategoryCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { getAllCategories } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export default function CategoriesPage() {
  const categories = getAllCategories()

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-12">
        <Breadcrumb items={[{ label: 'All Categories' }]} />
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold uppercase tracking-tight text-text-primary">
            All Spare Part Categories
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {categories.length} specialized categories covering engine, braking, electrical, suspension, and touring accessories.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </StorefrontShell>
  )
}
