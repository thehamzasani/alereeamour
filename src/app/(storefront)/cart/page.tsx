'use client'

import Link from 'next/link'
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import EmptyState from '@/components/shared/EmptyState'
import { useCart } from '@/hooks/useCart'
import { formatPrice, getEffectivePrice } from '@/lib/utils'
import { FREE_SHIPPING_THRESHOLD } from '@/constants'

export default function CartPage() {
  const { items, subtotal, count, removeItem, updateQty } = useCart()

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse our collection of couple accessories and find something special."
          action={{ label: 'Continue Shopping', href: '/products' }}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 font-display text-2xl font-bold text-foreground">Shopping Cart ({count})</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Items */}
        <div className="space-y-4">
          {freeShippingRemaining > 0 ? (
            <div className="rounded-lg bg-brand-light/20 p-3 text-center text-xs text-muted-foreground">
              <p className="mb-1">
                Add <span className="font-semibold text-brand">{formatPrice(freeShippingRemaining)}</span> more for free shipping!
              </p>
              <Progress value={progressPct} className="h-1.5" />
            </div>
          ) : (
            <div className="rounded-lg bg-green-100 p-3 text-center text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
              You&apos;ve unlocked free shipping! 🎉
            </div>
          )}

          {items.map((item) => {
            const price = getEffectivePrice(item.variant)
            const lineTotal = price * item.quantity
            return (
              <div key={item.id} className="flex gap-4 rounded-lg border bg-card p-4">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted"
                >
                  {item.product.images[0] && (
                    <img
                      src={item.product.images[0].url}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="text-sm font-medium text-foreground hover:text-brand transition-colors line-clamp-2"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {(item.variant.color || item.variant.size) && (
                    <p className="text-xs text-muted-foreground">
                      {[item.variant.color, item.variant.size, item.variant.material].filter(Boolean).join(' / ')}
                    </p>
                  )}
                  {item.personalizationText && (
                    <p className="truncate text-xs italic text-muted-foreground">
                      &ldquo;{item.personalizationText}&rdquo;
                    </p>
                  )}
                  {item.giftWrap && (
                    <Badge variant="secondary" className="text-[10px]">Gift Wrap</Badge>
                  )}
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => item.quantity > 1 && updateQty({ id: item.id, quantity: item.quantity - 1 })}
                        disabled={item.quantity <= 1}
                        className="flex h-7 w-7 items-center justify-center rounded border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="flex h-7 w-10 items-center justify-center rounded border bg-background text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty({ id: item.id, quantity: item.quantity + 1 })}
                        disabled={item.quantity >= item.variant.stock}
                        className="flex h-7 w-7 items-center justify-center rounded border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="ml-2 shrink-0 font-accent text-sm font-semibold text-foreground">
                      {formatPrice(lineTotal)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}

          <Link
            href="/products"
            className="mt-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-brand transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-lg border bg-card p-4">
            <h3 className="mb-4 text-sm font-semibold text-foreground">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-green-600 dark:text-green-400">
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : 'Calculated at checkout'}
                </span>
              </div>
            </div>
            <Separator className="my-3" />
            <div className="flex justify-between text-base font-semibold">
              <span className="text-foreground">Total</span>
              <span className="text-brand">{formatPrice(subtotal)}</span>
            </div>
            <Button asChild className="mt-4 w-full">
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>
          </div>

          {/* Payment badges */}
          <div className="mt-3 rounded-lg border bg-card p-3 text-center text-xs text-muted-foreground">
            <p className="mb-1">Secure checkout by</p>
            <p className="font-semibold text-brand">PayFast</p>
            <p className="mt-1">Visa · Mastercard · JazzCash · EasyPaisa · COD</p>
          </div>
        </div>
      </div>
    </div>
  )
}
