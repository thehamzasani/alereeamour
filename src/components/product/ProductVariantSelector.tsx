'use client'

import { cn } from '@/lib/utils'
import type { ProductVariantData } from '@/types'

interface ProductVariantSelectorProps {
  variants: ProductVariantData[]
  onSelect: (variant: ProductVariantData) => void
  selectedId?: string
}

export default function ProductVariantSelector({ variants, onSelect, selectedId }: ProductVariantSelectorProps) {
  const colors = variants.filter((v) => v.color)
  const sizes = variants.filter((v) => v.size)
  const materials = variants.filter((v) => v.material)

  // Deduplicate and choose display format
  const uniqueColors = Array.from(new Set(colors.map((v) => v.color!)))
  const uniqueSizes = Array.from(new Set(sizes.map((v) => v.size!)))
  const uniqueMaterials = Array.from(new Set(materials.map((v) => v.material!)))

  // If no meaningful attributes, show a single pill
  if (uniqueColors.length === 0 && uniqueSizes.length === 0 && uniqueMaterials.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Options</p>
        {variants.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelect(v)}
            disabled={v.stock === 0}
            className={cn(
              'rounded-lg border px-4 py-2 text-sm font-medium transition-all',
              selectedId === v.id
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-card text-foreground hover:border-brand',
              v.stock === 0 && 'cursor-not-allowed opacity-40'
            )}
          >
            {v.sku} — {v.stock > 0 ? 'In Stock' : 'Out of Stock'}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {uniqueColors.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">
            Color: <span className="text-muted-foreground font-normal">
              {variants.find((v) => v.id === selectedId)?.color ?? 'Select'}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {uniqueColors.map((color) => {
              const variant = colors.find((v) => v.color === color && (v.stock > 0 || v.id === selectedId))
              const hasStock = colors.some((v) => v.color === color && v.stock > 0)
              const isSelected = selectedId === variant?.id
              return (
                <button
                  key={color}
                  onClick={() => variant && onSelect(variant)}
                  disabled={!hasStock && variant?.id !== selectedId}
                  className={cn(
                    'h-8 w-8 rounded-full border-2 transition-all',
                    isSelected ? 'border-brand scale-110 shadow-md' : 'border-border',
                    !hasStock && 'cursor-not-allowed opacity-30'
                  )}
                  style={{ backgroundColor: color.toLowerCase() }}
                  title={color}
                  aria-label={color}
                />
              )
            })}
          </div>
        </div>
      )}

      {uniqueSizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">
            Size: <span className="text-muted-foreground font-normal">
              {variants.find((v) => v.id === selectedId)?.size ?? 'Select'}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {uniqueSizes.map((size) => {
              const variant = sizes.find((v) => v.size === size && v.id === selectedId)
                ?? sizes.find((v) => v.size === size && v.stock > 0)
              const hasStock = sizes.some((v) => v.size === size && v.stock > 0)
              const isSelected = selectedId === variant?.id
              return (
                <button
                  key={size}
                  onClick={() => variant && onSelect(variant)}
                  disabled={!hasStock}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-sm font-medium transition-all',
                    isSelected
                      ? 'border-brand bg-brand text-white'
                      : 'border-border bg-card text-foreground hover:border-brand',
                    !hasStock && 'cursor-not-allowed opacity-40 line-through'
                  )}
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {uniqueMaterials.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">
            Material: <span className="text-muted-foreground font-normal">
              {variants.find((v) => v.id === selectedId)?.material ?? 'Select'}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {uniqueMaterials.map((material) => {
              const variant = materials.find((v) => v.material === material && v.id === selectedId)
                ?? materials.find((v) => v.material === material && v.stock > 0)
              const hasStock = materials.some((v) => v.material === material && v.stock > 0)
              const isSelected = selectedId === variant?.id
              return (
                <button
                  key={material}
                  onClick={() => variant && onSelect(variant)}
                  disabled={!hasStock}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-sm font-medium transition-all',
                    isSelected
                      ? 'border-brand bg-brand text-white'
                      : 'border-border bg-card text-foreground hover:border-brand',
                    !hasStock && 'cursor-not-allowed opacity-40'
                  )}
                >
                  {material}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
