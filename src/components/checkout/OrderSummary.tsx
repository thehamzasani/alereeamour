'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { cn, formatPrice } from '@/lib/utils'
import type { ProductImage } from '@/types'

interface SummaryItem {
  id: string
  quantity: number
  price: number
  product: {
    name: string
    slug: string
    images: ProductImage[]
  }
  variant: {
    color?: string | null
    size?: string | null
    material?: string | null
  }
}

interface OrderSummaryProps {
  items: SummaryItem[]
  subtotal: number
  discountAmount: number
  shippingAmount: number
  codFee: number
  giftCardDiscount: number
  total: number
  className?: string
}

export default function OrderSummary({
  items,
  subtotal,
  discountAmount,
  shippingAmount,
  codFee,
  giftCardDiscount,
  total,
  className,
}: OrderSummaryProps) {
  const [collapsed, setCollapsed] = useState(true)

  return (
    <div className={cn('rounded-lg border bg-card', className)}>
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center justify-between p-4 text-sm font-semibold text-foreground md:hidden"
      >
        Order Summary ({items.length} item{items.length !== 1 ? 's' : ''})
        {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
      </button>

      <div className={cn(collapsed ? 'hidden' : 'block', 'md:block')}>
        <div className="hidden p-4 pb-0 md:block">
          <h3 className="text-sm font-semibold text-foreground">Order Summary</h3>
        </div>

        {/* Items */}
        <div className="space-y-3 p-4">
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-3">
              <Link
                href={`/products/${item.product.slug}`}
                className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted"
              >
                {item.product.images[0] && (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="line-clamp-2 text-xs font-medium text-foreground hover:text-brand transition-colors"
                >
                  {item.product.name}
                </Link>
                <p className="text-[10px] text-muted-foreground">
                  {[item.variant.color, item.variant.size, item.variant.material].filter(Boolean).join(' / ') || '—'}
                </p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <p className="shrink-0 font-accent text-sm font-semibold text-foreground">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <Separator />

        {/* Totals */}
        <div className="space-y-1.5 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-foreground">{formatPrice(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discount</span>
              <span className="text-green-600 dark:text-green-400">-{formatPrice(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className={shippingAmount === 0 ? 'text-green-600 dark:text-green-400' : 'text-foreground'}>
              {shippingAmount === 0 ? 'Free' : formatPrice(shippingAmount)}
            </span>
          </div>
          {codFee > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">COD Fee</span>
              <span className="text-foreground">{formatPrice(codFee)}</span>
            </div>
          )}
          {giftCardDiscount > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gift Card</span>
              <span className="text-green-600 dark:text-green-400">-{formatPrice(giftCardDiscount)}</span>
            </div>
          )}
          <Separator className="my-2" />
          <div className="flex justify-between text-base font-semibold">
            <span className="text-foreground">Total</span>
            <span className="font-accent text-brand">{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
