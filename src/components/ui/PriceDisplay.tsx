import { formatCurrency } from '@/lib/utils'

interface PriceDisplayProps {
  price: number
  originalPrice?: number
  discount?: number
  size?: 'sm' | 'md' | 'lg'
}

export function PriceDisplay({ price, originalPrice, discount, size = 'md' }: PriceDisplayProps) {
  const sizeClasses = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl md:text-3xl',
  }

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={`font-bold text-text-primary ${sizeClasses[size]}`}>
        {formatCurrency(price)}
      </span>
      {originalPrice && originalPrice > price && (
        <span className="text-xs md:text-sm text-text-secondary line-through">
          {formatCurrency(originalPrice)}
        </span>
      )}
      {discount && discount > 0 ? (
        <span className="rounded bg-success/10 px-1.5 py-0.5 text-[11px] font-semibold text-success">
          {discount}% OFF
        </span>
      ) : null}
    </div>
  )
}
