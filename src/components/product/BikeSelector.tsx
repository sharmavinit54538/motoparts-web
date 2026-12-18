'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bike, BookmarkPlus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { BikeBrand } from '@/types'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { addGarageBikeThunk, fetchBikeBrandsThunk } from '@/redux/slices/garageSlice'

interface BikeSelectorProps {
  bikeBrands?: BikeBrand[]
  compact?: boolean
  onSelect?: (brandId: string, modelId: string) => void
}

export function BikeSelector({ bikeBrands: initialBikeBrands, compact = false, onSelect }: BikeSelectorProps) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const storeBikeBrands = useAppSelector((s) => s.garage.bikeBrands)
  const bikeBrands = initialBikeBrands && initialBikeBrands.length > 0 ? initialBikeBrands : storeBikeBrands

  const [brandId, setBrandId] = useState('')
  const [modelId, setModelId] = useState('')
  const [yearId, setYearId] = useState('')
  const [variantId, setVariantId] = useState('')

  useEffect(() => {
    if ((!initialBikeBrands || initialBikeBrands.length === 0) && storeBikeBrands.length === 0) {
      void dispatch(fetchBikeBrandsThunk(true))
    }
  }, [initialBikeBrands, storeBikeBrands.length, dispatch])

  const selectedBrand = bikeBrands.find((b) => b.id === brandId)
  const selectedModel = selectedBrand?.models.find((m) => m.id === modelId)
  const selectedYear = selectedModel?.years.find((y) => y.id === yearId)
  const selectedVariant = selectedYear?.variants.find((v) => v.id === variantId)

  const handleBrandChange = (id: string) => {
    setBrandId(id)
    setModelId('')
    setYearId('')
    setVariantId('')
  }

  const handleModelChange = (id: string) => {
    setModelId(id)
    setYearId('')
    setVariantId('')
  }

  const handleYearChange = (id: string) => {
    setYearId(id)
    setVariantId('')
  }

  const handleFindParts = () => {
    if (!brandId) {
      toast.error('Please select a motorcycle brand')
      return
    }
    if (onSelect) {
      onSelect(brandId, modelId)
      return
    }
    const params = new URLSearchParams()
    if (brandId) params.set('bikeBrand', brandId)
    if (modelId) params.set('bikeModel', modelId)
    if (selectedYear) params.set('year', String(selectedYear.year))
    router.push(`/shop?${params.toString()}`)
  }

  const handleSaveToGarage = async () => {
    if (!selectedBrand || !selectedModel || !selectedYear || !selectedVariant) {
      toast.error('Please select brand, model, year, and variant to save')
      return
    }
    try {
      await dispatch(
        addGarageBikeThunk({
          brandId: selectedBrand.id,
          brandName: selectedBrand.name,
          modelId: selectedModel.id,
          modelName: selectedModel.name,
          yearId: selectedYear.id,
          year: selectedYear.year,
          variantId: selectedVariant.id,
          variantName: selectedVariant.name,
          isPrimary: true,
        })
      ).unwrap()
      toast.success(`Saved ${selectedBrand.name} ${selectedModel.name} to My Garage`)
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not save motorcycle to garage')
    }
  }

  return (
    <div
      className={`rounded-card border border-dark-tertiary bg-dark-secondary ${
        compact ? 'p-4' : 'p-5 md:p-6'
      } text-white shadow-card`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-button bg-primary/15 text-primary">
            <Bike className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-bold tracking-wide uppercase">
              Find Parts for Your Bike
            </h3>
            <p className="text-xs text-text-secondary">
              Select your machine for 100% guaranteed fitment
            </p>
          </div>
        </div>
        {selectedVariant && (
          <button
            type="button"
            onClick={handleSaveToGarage}
            className="inline-flex items-center gap-1.5 rounded-button border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary hover:text-white transition"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save to My Garage
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <select
          aria-label="Select motorcycle brand"
          value={brandId}
          onChange={(e) => handleBrandChange(e.target.value)}
          className="rounded-button border border-dark-tertiary bg-dark-tertiary px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none"
        >
          <option value="">1. Select Brand</option>
          {bikeBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Select motorcycle model"
          value={modelId}
          disabled={!selectedBrand}
          onChange={(e) => handleModelChange(e.target.value)}
          className="rounded-button border border-dark-tertiary bg-dark-tertiary px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none disabled:opacity-50"
        >
          <option value="">2. Select Model</option>
          {selectedBrand?.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Select manufacturing year"
          value={yearId}
          disabled={!selectedModel}
          onChange={(e) => handleYearChange(e.target.value)}
          className="rounded-button border border-dark-tertiary bg-dark-tertiary px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none disabled:opacity-50"
        >
          <option value="">3. Select Year</option>
          {selectedModel?.years.map((y) => (
            <option key={y.id} value={y.id}>
              {y.year}
            </option>
          ))}
        </select>

        <select
          aria-label="Select variant"
          value={variantId}
          disabled={!selectedYear}
          onChange={(e) => setVariantId(e.target.value)}
          className="rounded-button border border-dark-tertiary bg-dark-tertiary px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none disabled:opacity-50"
        >
          <option value="">4. Select Variant</option>
          {selectedYear?.variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} ({v.cc}cc)
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleFindParts}
          className="btn-primary w-full justify-center py-2.5 text-sm font-semibold"
        >
          <Search className="h-4 w-4" />
          Search Compatible Parts
        </button>
      </div>
    </div>
  )
}
