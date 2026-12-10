import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'

interface CompatibilityIndicatorProps {
  status: 'confirmed' | 'unverified' | 'incompatible'
  bikeName?: string
  compact?: boolean
}

export function CompatibilityIndicator({
  status,
  bikeName,
  compact = false,
}: CompatibilityIndicatorProps) {
  if (status === 'confirmed') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-md bg-success/10 text-success ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } font-medium`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{bikeName ? `Fits ${bikeName}` : 'Exact Fit Guaranteed'}</span>
      </div>
    )
  }

  if (status === 'incompatible') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-md bg-error/10 text-error ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
        } font-medium`}
      >
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{bikeName ? `Does not fit ${bikeName}` : 'Incompatible'}</span>
      </div>
    )
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 text-amber-700 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs'
      } font-medium`}
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      <span>{bikeName ? `Verify fit for ${bikeName}` : 'Universal / Verify Fit'}</span>
    </div>
  )
}
