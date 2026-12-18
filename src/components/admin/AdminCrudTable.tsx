'use client'

import { useCallback, useEffect, useState } from 'react'
import { Search, Plus, Trash2, Edit2, RefreshCw, X } from 'lucide-react'
import { toast } from 'sonner'

export interface ColumnDef<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
}

export interface FieldDef {
  key: string
  label: string
  type?: 'text' | 'number' | 'select' | 'checkbox'
  options?: Array<{ value: string; label: string } | string>
  required?: boolean
  defaultValue?: string | number | boolean
}

interface AdminCrudTableProps<T extends { id: string }> {
  title: string
  resource: string
  columns: ColumnDef<T>[]
  createFields?: FieldDef[]
  editFields?: FieldDef[]
  searchPlaceholder?: string
  onAddLabel?: string
}

const PAGE_SIZE = 20

function buildInitialValues(fields: FieldDef[], source?: Record<string, unknown>): Record<string, string | number | boolean> {
  const values: Record<string, string | number | boolean> = {}
  for (const f of fields) {
    if (source && source[f.key] !== undefined && source[f.key] !== null) {
      values[f.key] = source[f.key] as string | number | boolean
    } else if (f.defaultValue !== undefined) {
      values[f.key] = f.defaultValue
    } else if (f.type === 'checkbox') {
      values[f.key] = false
    } else if (f.type === 'number') {
      values[f.key] = 0
    } else {
      values[f.key] = ''
    }
  }
  return values
}

export function AdminCrudTable<T extends { id: string }>({
  title,
  resource,
  columns,
  createFields,
  editFields,
  searchPlaceholder = 'Search records...',
  onAddLabel = 'Add New',
}: AdminCrudTableProps<T>) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingRow, setEditingRow] = useState<T | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string | number | boolean>>({})
  const [saving, setSaving] = useState(false)

  const loadRows = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/resource/${encodeURIComponent(resource)}`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || `Failed to load ${title}`)
        return
      }
      setRows(Array.isArray(data.rows) ? data.rows : [])
    } catch {
      toast.error(`Network error loading ${title}`)
    } finally {
      setLoading(false)
    }
  }, [resource, title])

  useEffect(() => {
    loadRows()
  }, [loadRows])

  const filtered = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(query.toLowerCase()))
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const openCreateModal = () => {
    if (!createFields || createFields.length === 0) return
    setEditingRow(null)
    setFormValues(buildInitialValues(createFields))
    setModalMode('create')
  }

  const openEditModal = (row: T) => {
    if (!editFields || editFields.length === 0) return
    setEditingRow(row)
    setFormValues(buildInitialValues(editFields, row as unknown as Record<string, unknown>))
    setModalMode('edit')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalMode) return
    setSaving(true)
    try {
      const method = modalMode === 'create' ? 'POST' : 'PATCH'
      const payload = modalMode === 'edit' && editingRow ? { id: editingRow.id, ...formValues } : formValues
      const res = await fetch(`/api/admin/resource/${encodeURIComponent(resource)}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Operation failed')
        return
      }
      if (Array.isArray(data.rows)) setRows(data.rows)
      toast.success(modalMode === 'create' ? 'Record created' : 'Record updated')
      setModalMode(null)
      setEditingRow(null)
    } catch {
      toast.error('Network error saving record')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setSaving(true)
    try {
      const res = await fetch(
        `/api/admin/resource/${encodeURIComponent(resource)}?id=${encodeURIComponent(deleteId)}`,
        { method: 'DELETE' }
      )
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to delete record')
        return
      }
      if (Array.isArray(data.rows)) setRows(data.rows)
      toast.success('Record removed')
      setDeleteId(null)
    } catch {
      toast.error('Network error deleting record')
    } finally {
      setSaving(false)
    }
  }

  const activeFields = modalMode === 'create' ? createFields || [] : editFields || []

  return (
    <div className="rounded-card border border-border bg-light-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            className="input py-2 pl-9 text-xs"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadRows}
            className="btn-outline px-3 py-2 text-xs"
            title="Refresh records"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          {createFields && createFields.length > 0 && (
            <button type="button" onClick={openCreateModal} className="btn-primary px-4 py-2 text-xs">
              <Plus className="h-4 w-4" /> {onAddLabel}
            </button>
          )}
        </div>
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
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="py-8 text-center text-xs text-text-secondary">
                  Loading {title.toLowerCase()}...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="py-8 text-center text-xs text-text-secondary">
                  No records found.
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.id} className="hover:bg-light/60">
                  {columns.map((c) => (
                    <td key={c.key} className="py-3 pr-4 text-xs md:text-sm">
                      {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
                    </td>
                  ))}
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {editFields && editFields.length > 0 && (
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          className="rounded p-1.5 text-text-secondary hover:bg-light hover:text-primary"
                          aria-label="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-text-secondary">
          <span>
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-outline px-2.5 py-1 text-xs disabled:opacity-40"
            >
              Prev
            </button>
            <span>Page {currentPage} / {totalPages}</span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="btn-outline px-2.5 py-1 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4">
          <form onSubmit={handleSave} className="w-full max-w-md rounded-card bg-light-white p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold uppercase text-text-primary">
                {modalMode === 'create' ? onAddLabel : `Edit ${title}`}
              </h3>
              <button type="button" onClick={() => setModalMode(null)} className="text-text-secondary hover:text-text-primary">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto space-y-3 pr-1">
              {activeFields.map((field) => {
                const val = formValues[field.key]
                if (field.type === 'checkbox') {
                  return (
                    <label key={field.key} className="flex items-center gap-2 text-xs font-medium text-text-primary">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                        className="h-4 w-4 accent-primary"
                      />
                      {field.label}
                    </label>
                  )
                }
                if (field.type === 'select' && field.options) {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">{field.label}</label>
                      <select
                        required={field.required}
                        value={String(val ?? '')}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="input text-xs"
                      >
                        {field.options.map((opt) => {
                          const optVal = typeof opt === 'string' ? opt : opt.value
                          const optLabel = typeof opt === 'string' ? opt : opt.label
                          return (
                            <option key={optVal} value={optVal}>
                              {optLabel}
                            </option>
                          )
                        })}
                      </select>
                    </div>
                  )
                }
                return (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">{field.label}</label>
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      required={field.required}
                      value={String(val ?? '')}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                      className="input text-xs"
                    />
                  </div>
                )
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalMode(null)} className="btn-outline px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-1.5 text-xs disabled:opacity-60">
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4">
          <div className="w-full max-w-sm rounded-card bg-light-white p-5 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-text-primary">Confirm Delete</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Are you sure you want to permanently remove record <strong>{deleteId}</strong>?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="btn-outline px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="btn bg-error text-white px-3 py-1.5 text-xs disabled:opacity-60"
              >
                {saving ? 'Removing...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
