'use client'

import { useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminAdjustInventoryMutation,
  useAdminInventoryHistoryQuery,
  useAdminListInventoryQuery,
  useAdminLowStockInventoryQuery,
  useAdminOutOfStockInventoryQuery,
} from '@/redux/api'

interface InventoryRow {
  id: string
  product_id: string
  sku: string
  product_name: string
  available_quantity: number
  reserved_quantity: number
  reorder_point: number
}

export default function AdminInventoryPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'
  const [filterMode, setFilterMode] = useState<'all' | 'low' | 'out'>('all')
  const [historyProductId, setHistoryProductId] = useState('')

  const { data: allRes, isLoading: loadingAll, refetch: refetchAll } = useAdminListInventoryQuery(
    { limit: 100 },
    { skip: skip || filterMode !== 'all' }
  )
  const { data: lowRes = [], isLoading: loadingLow, refetch: refetchLow } = useAdminLowStockInventoryQuery(
    undefined,
    { skip: skip || filterMode !== 'low' }
  )
  const { data: outRes = [], isLoading: loadingOut, refetch: refetchOut } = useAdminOutOfStockInventoryQuery(
    undefined,
    { skip: skip || filterMode !== 'out' }
  )
  const { data: history = [] } = useAdminInventoryHistoryQuery(historyProductId, {
    skip: skip || !historyProductId,
  })
  const [adjustInventory] = useAdminAdjustInventoryMutation()

  const rawItems =
    filterMode === 'all' ? allRes?.items || [] : filterMode === 'low' ? lowRes : outRes

  const rows: InventoryRow[] = rawItems.map((inv) => ({
    id: String(inv.product_id || inv.id),
    product_id: String(inv.product_id || inv.id),
    sku: String(inv.sku || ''),
    product_name: String(inv.product_name || inv.name || ''),
    available_quantity: Number(inv.available_quantity ?? inv.stock ?? 0),
    reserved_quantity: Number(inv.reserved_quantity ?? 0),
    reorder_point: Number(inv.reorder_point ?? 10),
  }))

  const handleRefresh = () => {
    if (filterMode === 'all') refetchAll()
    else if (filterMode === 'low') refetchLow()
    else refetchOut()
  }

  return (
    <AdminShell title="Inventory Management">
      <div className="space-y-6">
        <AdminCrudTable<InventoryRow>
          title="Inventory"
          rows={rows}
          loading={loadingAll || loadingLow || loadingOut}
          onRefresh={handleRefresh}
          headerActions={
            <div className="flex gap-1.5 text-xs">
              {[
                { id: 'all', label: 'All Stock' },
                { id: 'low', label: 'Low Stock' },
                { id: 'out', label: 'Out of Stock' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterMode(t.id as typeof filterMode)}
                  className={`rounded-button px-3 py-1.5 font-medium ${
                    filterMode === t.id ? 'bg-primary text-white' : 'border border-border bg-light'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          }
          columns={[
            { key: 'sku', label: 'SKU' },
            { key: 'product_name', label: 'Product' },
            {
              key: 'available_quantity',
              label: 'Available',
              render: (r) => (
                <span className={r.available_quantity > 0 ? 'font-bold text-success' : 'font-bold text-error'}>
                  {r.available_quantity}
                </span>
              ),
            },
            { key: 'reserved_quantity', label: 'Reserved' },
            { key: 'reorder_point', label: 'Reorder Point' },
          ]}
          rowActions={(row) => (
            <button
              type="button"
              onClick={() => setHistoryProductId(row.product_id)}
              className="text-xs font-medium text-primary hover:underline mr-2"
            >
              History
            </button>
          )}
          editFields={[
            { key: 'quantity_change', label: 'Quantity Change (+/-)', type: 'number', required: true, defaultValue: 5 },
            {
              key: 'type',
              label: 'Adjustment Type',
              type: 'select',
              options: ['purchase', 'adjustment', 'damage', 'return'],
              defaultValue: 'adjustment',
            },
            { key: 'notes', label: 'Reason / Reference Note' },
          ]}
          getInitialEditValues={() => ({
            quantity_change: 5,
            type: 'adjustment',
            notes: '',
          })}
          onUpdate={async (row, values) => {
            await adjustInventory({
              productId: row.product_id,
              quantity_change: Number(values.quantity_change),
              type: String(values.type || 'adjustment'),
              notes: values.notes ? String(values.notes) : undefined,
            }).unwrap()
          }}
        />

        {historyProductId && (
          <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold uppercase">
                Stock Audit Trail ({historyProductId})
              </h2>
              <button
                type="button"
                onClick={() => setHistoryProductId('')}
                className="text-xs text-text-secondary hover:text-text-primary"
              >
                Close
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-text-secondary">No stock movements logged yet.</p>
            ) : (
              <div className="divide-y divide-border text-xs">
                {history.map((h, i) => (
                  <div key={String(h.id || i)} className="flex justify-between py-2">
                    <span>
                      <strong className="uppercase">{String(h.transaction_type || h.type)}</strong> ·{' '}
                      {String(h.notes || '')}
                    </span>
                    <span className="font-mono font-bold">
                      {Number(h.quantity_change) > 0 ? `+${h.quantity_change}` : String(h.quantity_change)} (Bal:{' '}
                      {String(h.new_quantity ?? '—')})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  )
}
