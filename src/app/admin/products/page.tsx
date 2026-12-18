'use client'

import { Download, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'
import { getErrorMessage } from '@/lib/api/config'
import { mapProduct } from '@/lib/api/mappers'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { adminExportProductsCsvThunk } from '@/redux/slices/adminSlice'
import {
  useAdminBulkImportProductsMutation,
  useAdminCreateProductMutation,
  useAdminDeactivateProductMutation,
  useAdminListBrandsQuery,
  useAdminListCategoriesQuery,
  useAdminListProductsQuery,
  useAdminUpdateProductMutation,
} from '@/redux/api'
import { Product } from '@/types'

export default function AdminProductsPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data: prodRes, isLoading, isFetching, refetch } = useAdminListProductsQuery({ limit: 100 }, { skip })
  const { data: categories = [] } = useAdminListCategoriesQuery(undefined, { skip })
  const { data: brands = [] } = useAdminListBrandsQuery(undefined, { skip })

  const [createProduct] = useAdminCreateProductMutation()
  const [updateProduct] = useAdminUpdateProductMutation()
  const [deactivateProduct] = useAdminDeactivateProductMutation()
  const [bulkImport] = useAdminBulkImportProductsMutation()

  const rows: Product[] = (prodRes?.items || []).map(mapProduct)

  const brandOptions = brands.map((b) => ({
    value: String(b.id),
    label: String(b.name),
  }))
  const categoryOptions = categories.map((c) => ({
    value: String(c.id),
    label: String(c.name),
  }))

  const handleBulkUpload = async (file?: File) => {
    if (!file) return
    try {
      const res = await bulkImport(file).unwrap()
      toast.success(`Imported ${res.created} products${res.errors?.length ? ` (${res.errors.length} warnings)` : ''}`)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Bulk import failed'))
    }
  }

  const handleExportCsv = async () => {
    try {
      await dispatch(adminExportProductsCsvThunk()).unwrap()
      toast.success('Products CSV exported')
    } catch (err) {
      toast.error(getErrorMessage(err, 'CSV export failed'))
    }
  }

  return (
    <AdminShell title="Product Management">
      <AdminCrudTable<Product>
        title="Products"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Product"
        headerActions={
          <>
            <label className="btn-outline px-3 py-2 text-xs cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Bulk CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => handleBulkUpload(e.target.files?.[0])}
              />
            </label>
            <button type="button" onClick={handleExportCsv} className="btn-outline px-3 py-2 text-xs">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </>
        }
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
          { key: 'brand_id', label: 'Brand', type: 'select', options: brandOptions, required: true },
          { key: 'category_id', label: 'Category', type: 'select', options: categoryOptions, required: true },
          { key: 'price', label: 'Selling Price (INR)', type: 'number', required: true },
          { key: 'original_price', label: 'MRP (INR)', type: 'number', required: true },
          { key: 'stock_quantity', label: 'Initial Stock', type: 'number', required: true, defaultValue: 10 },
          { key: 'oem_part_number', label: 'OEM Part Number' },
          { key: 'warranty_months', label: 'Warranty (Months)', type: 'number', defaultValue: 6 },
          { key: 'is_oem', label: 'OEM Genuine Part', type: 'checkbox', defaultValue: true },
          { key: 'is_universal_fit', label: 'Universal Fit', type: 'checkbox', defaultValue: false },
          { key: 'description', label: 'Description', type: 'textarea' },
        ]}
        editFields={[
          { key: 'name', label: 'Product Name', required: true },
          { key: 'brand_id', label: 'Brand', type: 'select', options: brandOptions, required: true },
          { key: 'category_id', label: 'Category', type: 'select', options: categoryOptions, required: true },
          { key: 'price', label: 'Selling Price (INR)', type: 'number', required: true },
          { key: 'original_price', label: 'MRP (INR)', type: 'number', required: true },
          { key: 'stock_quantity', label: 'Stock Quantity', type: 'number', required: true },
          { key: 'warranty_months', label: 'Warranty (Months)', type: 'number' },
          { key: 'is_oem', label: 'OEM Genuine Part', type: 'checkbox' },
        ]}
        getInitialEditValues={(row) => ({
          name: row.name,
          brand_id: row.brandId,
          category_id: row.categoryId,
          price: row.price,
          original_price: row.originalPrice,
          stock_quantity: row.stock,
          warranty_months: row.warrantyMonths,
          is_oem: row.isOEM,
        })}
        onCreate={async (values) => {
          await createProduct({
            sku: String(values.sku),
            name: String(values.name),
            brand_id: String(values.brand_id),
            category_id: String(values.category_id),
            price: Number(values.price),
            original_price: Number(values.original_price),
            stock_quantity: Number(values.stock_quantity),
            oem_part_number: values.oem_part_number ? String(values.oem_part_number) : undefined,
            warranty_months: Number(values.warranty_months || 0),
            is_oem: Boolean(values.is_oem),
            is_genuine_oem: Boolean(values.is_oem),
            is_universal_fit: Boolean(values.is_universal_fit),
            description: values.description ? String(values.description) : undefined,
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updateProduct({
            productId: row.id,
            data: {
              name: String(values.name),
              brand_id: String(values.brand_id),
              category_id: String(values.category_id),
              price: Number(values.price),
              original_price: Number(values.original_price),
              stock_quantity: Number(values.stock_quantity),
              warranty_months: Number(values.warranty_months || 0),
              is_oem: Boolean(values.is_oem),
            },
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deactivateProduct(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
