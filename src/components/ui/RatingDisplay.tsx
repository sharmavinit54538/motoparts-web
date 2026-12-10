import { Star } from 'lucide-react'

interface RatingDisplayProps {
  rating: number
  reviewCount?: number
  size?: 'sm' | 'md'
}

export function RatingDisplay({ rating, reviewCount, size = 'sm' }: RatingDisplayProps) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded bg-success px-1.5 py-0.5 font-semibold text-white ${
          size === 'sm' ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {rating.toFixed(1)}
        <Star className="h-3 w-3 fill-current" />
      </span>
      {reviewCount !== undefined && (
        <span className="text-xs text-text-secondary">({reviewCount})</span>
      )}
    </div>
  )
}
