'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'
import { Product } from '@/types'

export default function AdminProductsPage() {
  return (
    <AdminShell title="Product Management">
      <AdminCrudTable<Product>
        title="Products"
        resource="products"
        onAddLabel="Add Product"
        columns={[
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product Name' },
          { key: 'brandName', label: 'Brand' },
          { key: 'categoryName', label: 'Category' },
          { key: 'price', label: 'Price', render: (r) => formatCurrency(r.price) },
          {
            key: 'stock',
            label: 'Stock',
            render: (r) => (
              <span className={r.stock > 0 ? 'text-success font-semibold' : 'text-error font-semibold'}>
                {r.stock}
              </span>
            ),
          },
        ]}
        createFields={[
          { key: 'sku', label: 'SKU', required: true },
          { key: 'name', label: 'Product Name', required: true },
          { key: 'brandName', label: 'Brand', required: true, defaultValue: 'Brembo' },
          { key: 'categoryName', label: 'Category', required: true, defaultValue: 'Brakes' },
          { key: 'price', label: 'Price (INR)', type: 'number', required: true },
          { key: 'originalPrice', label: 'MRP (INR)', type: 'number', required: true },
          { key: 'stock', label: 'Initial Stock', type: 'number', required: true, defaultValue: 10 },
          { key: 'oemPartNumber', label: 'OEM Part Number' },
          { key: 'warrantyMonths', label: 'Warranty (Months)', type: 'number', defaultValue: 6 },
          { key: 'isOEM', label: 'OEM Genuine Part', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'name', label: 'Product Name', required: true },
          { key: 'brandName', label: 'Brand', required: true },
          { key: 'categoryName', label: 'Category', required: true },
          { key: 'price', label: 'Price (INR)', type: 'number', required: true },
          { key: 'stock', label: 'Stock Quantity', type: 'number', required: true },
        ]}
      />
    </AdminShell>
  )
}
