'use client'

import { useState } from 'react'
import { Search, Plus, Trash2, Edit2 } from 'lucide-react'
import { toast } from 'sonner'

export interface ColumnDef<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
}

interface AdminCrudTableProps<T extends { id: string }> {
  title: string
  rows: T[]
  columns: ColumnDef<T>[]
  searchPlaceholder?: string
  onAddLabel?: string
}

export function AdminCrudTable<T extends { id: string }>({
  title,
  rows: initialRows,
  columns,
  searchPlaceholder = 'Search records...',
  onAddLabel = 'Add New',
}: AdminCrudTableProps<T>) {
  const [rows, setRows] = useState<T[]>(initialRows)
  const [query, setQuery] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filtered = rows.filter((r) =>
    JSON.stringify(r).toLowerCase().includes(query.toLowerCase())
  )

  const handleDelete = () => {
    if (!deleteId) return
    setRows((prev) => prev.filter((r) => r.id !== deleteId))
    setDeleteId(null)
    toast.success('Record removed (mock state)')
  }

  return (
    <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="input py-2 pl-9 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => toast.info(`${title}: Create dialog opened (mock CRUD)`)}
          className="btn-primary px-4 py-2 text-xs"
        >
          <Plus className="h-4 w-4" /> {onAddLabel}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-text-secondary">
              {columns.map((c) => (
                <th key={c.key} className="py-2.5 pr-4 font-semibold">{c.label}</th>
              ))}
              <th className="py-2.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.slice(0, 15).map((row) => (
              <tr key={row.id} className="hover:bg-light/60">
                {columns.map((c) => (
                  <td key={c.key} className="py-3 pr-4 text-xs md:text-sm">
                    {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
                  </td>
                ))}
                <td className="py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toast.info(`Editing ${row.id} (mock)`)}
                      className="rounded p-1.5 text-text-secondary hover:bg-light hover:text-primary"
                      aria-label="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(row.id)}
                      className="rounded p-1.5 text-text-secondary hover:bg-error/10 hover:text-error"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4">
          <div className="w-full max-w-sm rounded-card bg-light-white p-5 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-text-primary">Confirm Delete</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Are you sure you want to remove record <strong>{deleteId}</strong>?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="btn-outline px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button type="button" onClick={handleDelete} className="btn bg-error text-white px-3 py-1.5 text-xs">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
