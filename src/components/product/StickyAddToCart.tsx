'use client'

import { useEffect, useState } from 'react'
import { cn, getEffectivePrice, formatPrice } from '@/lib/utils'
import AddToCartButton from '@/components/product/AddToCartButton'
import type { ProductVariantData } from '@/types'

interface StickyAddToCartProps {
  productName: string
  selectedVariant?: ProductVariantData
  addToCartProps: {
    variantId: string
    productId: string
    personalizationText?: string
    giftWrap?: boolean
    giftMessage?: string
    outOfStock?: boolean
  }
  sentinelRef: React.RefObject<HTMLDivElement | null>
}

export default function StickyAddToCart({
  productName,
  selectedVariant,
  addToCartProps,
  sentinelRef,
}: StickyAddToCartProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinelRef])

  const price = selectedVariant ? getEffectivePrice(selectedVariant) : 0
  const variantLabel = selectedVariant
    ? [selectedVariant.color, selectedVariant.size, selectedVariant.material].filter(Boolean).join(' / ')
    : 'Select options'

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card p-3 shadow-lg transition-transform duration-300 md:left-auto md:right-0 md:w-[calc(100%-theme(spacing.8))] lg:w-[calc(100%-theme(spacing.16))]',
        visible ? 'translate-y-0' : 'translate-y-full'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{productName}</p>
          <p className="truncate text-xs text-muted-foreground">{variantLabel}</p>
        </div>
        <p className="shrink-0 font-accent text-lg font-semibold text-foreground">
          {price > 0 ? formatPrice(price) : ''}
        </p>
        <AddToCartButton {...addToCartProps} compact />
      </div>
    </div>
  )
}
