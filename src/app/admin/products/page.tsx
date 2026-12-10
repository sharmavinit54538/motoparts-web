'use client'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { PRODUCTS } from '@/data/products'
import { formatCurrency } from '@/lib/utils'

export default function AdminProductsPage() {
  return (
    <AdminShell title="Product Management">
      <AdminCrudTable
        title="Products"
        rows={PRODUCTS}
        onAddLabel="Add Product"
        columns={[
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product Name' },
          { key: 'brandName', label: 'Brand' },
          { key: 'categoryName', label: 'Category' },
          { key: 'price', label: 'Price', render: (r) => formatCurrency(r.price) },
          { key: 'stock', label: 'Stock', render: (r) => <span className={r.stock > 0 ? 'text-success font-semibold' : 'text-error font-semibold'}>{r.stock}</span> },
        ]}
      />
    </AdminShell>
  )
}
