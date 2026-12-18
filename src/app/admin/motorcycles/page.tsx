'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { AdminShell } from '@/components/admin/AdminShell'
import { getErrorMessage } from '@/lib/api/config'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateBikeBrandMutation,
  useAdminCreateBikeModelMutation,
  useAdminCreateBikeVariantMutation,
  useAdminCreateBikeYearMutation,
  useAdminDeleteBikeBrandMutation,
  useAdminDeleteBikeModelMutation,
  useAdminDeleteBikeVariantMutation,
  useAdminDeleteBikeYearMutation,
  useAdminListBikeBrandsQuery,
  useAdminListBikeModelsQuery,
  useAdminListBikeVariantsQuery,
  useAdminListBikeYearsQuery,
} from '@/redux/api'

export default function AdminMotorcyclesPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const [selectedBrandId, setSelectedBrandId] = useState('')
  const [selectedModelId, setSelectedModelId] = useState('')
  const [selectedYearId, setSelectedYearId] = useState('')

  const [newBrandName, setNewBrandName] = useState('')
  const [newModelName, setNewModelName] = useState('')
  const [newYearNum, setNewYearNum] = useState(2025)
  const [newVariantName, setNewVariantName] = useState('')
  const [newVariantCc, setNewVariantCc] = useState(350)

  const { data: brands = [] } = useAdminListBikeBrandsQuery(undefined, { skip })
  const { data: models = [] } = useAdminListBikeModelsQuery(selectedBrandId, {
    skip: skip || !selectedBrandId,
  })
  const { data: years = [] } = useAdminListBikeYearsQuery(selectedModelId, {
    skip: skip || !selectedModelId,
  })
  const { data: variants = [] } = useAdminListBikeVariantsQuery(selectedYearId, {
    skip: skip || !selectedYearId,
  })

  const [createBrand] = useAdminCreateBikeBrandMutation()
  const [deleteBrand] = useAdminDeleteBikeBrandMutation()
  const [createModel] = useAdminCreateBikeModelMutation()
  const [deleteModel] = useAdminDeleteBikeModelMutation()
  const [createYear] = useAdminCreateBikeYearMutation()
  const [deleteYear] = useAdminDeleteBikeYearMutation()
  const [createVariant] = useAdminCreateBikeVariantMutation()
  const [deleteVariant] = useAdminDeleteBikeVariantMutation()

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBrandName.trim()) return
    try {
      await createBrand({ name: newBrandName.trim(), is_active: true }).unwrap()
      setNewBrandName('')
      toast.success('Bike brand added')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add bike brand'))
    }
  }

  const handleAddModel = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBrandId || !newModelName.trim()) return
    try {
      await createModel({ brandId: selectedBrandId, data: { name: newModelName.trim(), is_active: true } }).unwrap()
      setNewModelName('')
      toast.success('Model added')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add model'))
    }
  }

  const handleAddYear = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedModelId || !newYearNum) return
    try {
      await createYear({ modelId: selectedModelId, year: Number(newYearNum), is_active: true }).unwrap()
      toast.success('Year added')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add year'))
    }
  }

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedYearId || !newVariantName.trim()) return
    try {
      await createVariant({
        yearId: selectedYearId,
        data: { name: newVariantName.trim(), cc: Number(newVariantCc) || undefined, is_active: true },
      }).unwrap()
      setNewVariantName('')
      toast.success('Variant added')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add variant'))
    }
  }

  return (
    <AdminShell title="Motorcycle Hierarchy Management">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {/* Bike Brands */}
        <div className="rounded-card border border-border bg-light-white p-4 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold uppercase">1. Bike Brands ({brands.length})</h2>
          <form onSubmit={handleAddBrand} className="flex gap-2">
            <input
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              placeholder="Brand name..."
              className="input py-1.5 text-xs"
            />
            <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
          <div className="max-h-96 space-y-1 overflow-y-auto text-xs">
            {brands.map((b) => {
              const id = String(b.id)
              return (
                <div
                  key={id}
                  className={`flex items-center justify-between rounded px-2.5 py-2 cursor-pointer ${
                    selectedBrandId === id ? 'bg-primary text-white' : 'hover:bg-light'
                  }`}
                  onClick={() => {
                    setSelectedBrandId(id)
                    setSelectedModelId('')
                    setSelectedYearId('')
                  }}
                >
                  <span className="font-medium">{String(b.name)}</span>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation()
                      await deleteBrand(id)
                      toast('Bike brand deactivated')
                    }}
                    className="opacity-70 hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bike Models */}
        <div className="rounded-card border border-border bg-light-white p-4 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold uppercase">2. Models ({models.length})</h2>
          <form onSubmit={handleAddModel} className="flex gap-2">
            <input
              disabled={!selectedBrandId}
              value={newModelName}
              onChange={(e) => setNewModelName(e.target.value)}
              placeholder={selectedBrandId ? 'Model name...' : 'Select brand first'}
              className="input py-1.5 text-xs disabled:opacity-50"
            />
            <button type="submit" disabled={!selectedBrandId} className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
          <div className="max-h-96 space-y-1 overflow-y-auto text-xs">
            {models.map((m) => {
              const id = String(m.id)
              return (
                <div
                  key={id}
                  className={`flex items-center justify-between rounded px-2.5 py-2 cursor-pointer ${
                    selectedModelId === id ? 'bg-primary text-white' : 'hover:bg-light'
                  }`}
                  onClick={() => {
                    setSelectedModelId(id)
                    setSelectedYearId('')
                  }}
                >
                  <span className="font-medium">{String(m.name)}</span>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation()
                      await deleteModel(id)
                      toast('Model deactivated')
                    }}
                    className="opacity-70 hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Model Years */}
        <div className="rounded-card border border-border bg-light-white p-4 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold uppercase">3. Years ({years.length})</h2>
          <form onSubmit={handleAddYear} className="flex gap-2">
            <input
              type="number"
              disabled={!selectedModelId}
              value={newYearNum}
              onChange={(e) => setNewYearNum(Number(e.target.value))}
              className="input py-1.5 text-xs disabled:opacity-50"
            />
            <button type="submit" disabled={!selectedModelId} className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
          <div className="max-h-96 space-y-1 overflow-y-auto text-xs">
            {years.map((y) => {
              const id = String(y.id)
              return (
                <div
                  key={id}
                  className={`flex items-center justify-between rounded px-2.5 py-2 cursor-pointer ${
                    selectedYearId === id ? 'bg-primary text-white' : 'hover:bg-light'
                  }`}
                  onClick={() => setSelectedYearId(id)}
                >
                  <span className="font-medium">{String(y.year)}</span>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation()
                      await deleteYear(id)
                      toast('Year deactivated')
                    }}
                    className="opacity-70 hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Variants */}
        <div className="rounded-card border border-border bg-light-white p-4 shadow-card space-y-3">
          <h2 className="font-heading text-base font-bold uppercase">4. Variants ({variants.length})</h2>
          <form onSubmit={handleAddVariant} className="space-y-2">
            <input
              disabled={!selectedYearId}
              value={newVariantName}
              onChange={(e) => setNewVariantName(e.target.value)}
              placeholder={selectedYearId ? 'Variant (e.g. ABS BS6)' : 'Select year first'}
              className="input py-1.5 text-xs disabled:opacity-50"
            />
            <div className="flex gap-2">
              <input
                type="number"
                disabled={!selectedYearId}
                value={newVariantCc}
                onChange={(e) => setNewVariantCc(Number(e.target.value))}
                placeholder="CC"
                className="input py-1.5 text-xs disabled:opacity-50"
              />
              <button type="submit" disabled={!selectedYearId} className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
          <div className="max-h-96 space-y-1 overflow-y-auto text-xs">
            {variants.map((v) => {
              const id = String(v.id)
              return (
                <div key={id} className="flex items-center justify-between rounded px-2.5 py-2 hover:bg-light">
                  <span>
                    {String(v.name)} {v.cc ? `(${String(v.cc)}cc)` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteVariant(id)
                      toast('Variant deactivated')
                    }}
                    className="text-text-secondary hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
