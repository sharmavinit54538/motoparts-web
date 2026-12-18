'use client'

import { useState } from 'react'
import { Search, Plus, Trash2, Edit2, RefreshCw, X } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'

export interface ColumnDef<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
}

export interface FieldDef {
  key: string
  label: string
  type?: 'text' | 'number' | 'select' | 'checkbox' | 'textarea' | 'password' | 'date'
  options?: Array<{ value: string; label: string } | string>
  required?: boolean
  defaultValue?: string | number | boolean
  placeholder?: string
}

interface AdminCrudTableProps<T extends { id: string }> {
  title: string
  rows: T[]
  loading?: boolean
  columns: ColumnDef<T>[]
  createFields?: FieldDef[]
  editFields?: FieldDef[]
  searchPlaceholder?: string
  onAddLabel?: string
  onRefresh?: () => void
  onCreate?: (values: Record<string, string | number | boolean>) => Promise<void>
  onUpdate?: (row: T, values: Record<string, string | number | boolean>) => Promise<void>
  onDelete?: (id: string, row: T) => Promise<void>
  getInitialEditValues?: (row: T) => Record<string, string | number | boolean>
  headerActions?: React.ReactNode
  rowActions?: (row: T) => React.ReactNode
}

const PAGE_SIZE = 20

function buildInitialValues(
  fields: FieldDef[],
  source?: Record<string, unknown>
): Record<string, string | number | boolean> {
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
    } else if (f.type === 'select' && f.options && f.options.length > 0) {
      const first = f.options[0]
      values[f.key] = typeof first === 'string' ? first : first.value
    } else {
      values[f.key] = ''
    }
  }
  return values
}

export function AdminCrudTable<T extends { id: string }>({
  title,
  rows,
  loading = false,
  columns,
  createFields,
  editFields,
  searchPlaceholder = 'Search records...',
  onAddLabel = 'Add New',
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
  getInitialEditValues,
  headerActions,
  rowActions,
}: AdminCrudTableProps<T>) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingRow, setEditingRow] = useState<T | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string | number | boolean>>({})
  const [saving, setSaving] = useState(false)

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
    const initialSource = getInitialEditValues
      ? getInitialEditValues(row)
      : (row as unknown as Record<string, unknown>)
    setFormValues(buildInitialValues(editFields, initialSource))
    setModalMode('edit')
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalMode) return
    setSaving(true)
    try {
      if (modalMode === 'create' && onCreate) {
        await onCreate(formValues)
        toast.success('Record created')
      } else if (modalMode === 'edit' && editingRow && onUpdate) {
        await onUpdate(editingRow, formValues)
        toast.success('Record updated')
      }
      setModalMode(null)
      setEditingRow(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Operation failed'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget || !onDelete) return
    setSaving(true)
    try {
      await onDelete(deleteTarget.id, deleteTarget)
      toast.success('Record removed')
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete record'))
    } finally {
      setSaving(false)
    }
  }

  const activeFields = modalMode === 'create' ? createFields || [] : editFields || []
  const hasActionsCol =
    Boolean(onUpdate && editFields && editFields.length > 0) ||
    Boolean(onDelete) ||
    Boolean(rowActions)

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
        <div className="flex flex-wrap items-center gap-2">
          {headerActions}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="btn-outline px-3 py-2 text-xs"
              title="Refresh records"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          )}
          {onCreate && createFields && createFields.length > 0 && (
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
                <th key={c.key} className="py-2.5 pr-4 font-semibold">
                  {c.label}
                </th>
              ))}
              {hasActionsCol && <th className="py-2.5 text-right font-semibold">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (hasActionsCol ? 1 : 0)} className="py-8 text-center text-xs text-text-secondary">
                  Loading {title.toLowerCase()}...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (hasActionsCol ? 1 : 0)} className="py-8 text-center text-xs text-text-secondary">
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
                  {hasActionsCol && (
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {rowActions && rowActions(row)}
                        {onUpdate && editFields && editFields.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            className="rounded p-1.5 text-text-secondary hover:bg-light hover:text-primary"
                            aria-label="Edit"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="rounded p-1.5 text-text-secondary hover:bg-error/10 hover:text-error"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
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
            <span>
              Page {currentPage} / {totalPages}
            </span>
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
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-text-secondary hover:text-text-primary"
              >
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
                if (field.type === 'textarea') {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-medium text-text-secondary">{field.label}</label>
                      <textarea
                        rows={3}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={String(val ?? '')}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="input text-xs"
                      />
                    </div>
                  )
                }
                return (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-medium text-text-secondary">{field.label}</label>
                    <input
                      type={
                        field.type === 'number'
                          ? 'number'
                          : field.type === 'password'
                          ? 'password'
                          : field.type === 'date'
                          ? 'date'
                          : 'text'
                      }
                      required={field.required}
                      placeholder={field.placeholder}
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
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary px-4 py-1.5 text-xs disabled:opacity-60">
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4">
          <div className="w-full max-w-sm rounded-card bg-light-white p-5 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-text-primary">Confirm Delete</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Are you sure you want to permanently remove record <strong>{deleteTarget.id}</strong>?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-outline px-3 py-1.5 text-xs"
              >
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
