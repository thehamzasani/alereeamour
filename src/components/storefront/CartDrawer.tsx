'use client'

import Link from 'next/link'
import { ShoppingBag, Trash2, Minus, Plus } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import EmptyState from '@/components/shared/EmptyState'
import { useCart } from '@/hooks/useCart'
import { formatPrice, getEffectivePrice } from '@/lib/utils'
import { FREE_SHIPPING_THRESHOLD, MAX_GIFT_MESSAGE_LENGTH } from '@/constants'

export default function CartDrawer() {
  const { items, subtotal, count, removeItem, updateQty } = useCart()

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-white hover:bg-white/15">
          <ShoppingBag className="h-4 w-4" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
          <span className="sr-only">Cart</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-sm">
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Cart ({count})
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 px-4">
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is empty"
              description="Browse our collection of couple accessories and find something special."
              action={{ label: 'Shop Now', href: '/products' }}
            />
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {freeShippingRemaining > 0 && (
                <div className="rounded-lg bg-brand-light/20 p-3 text-center text-xs text-muted-foreground">
                  <p className="mb-1">
                    Add <span className="font-semibold text-brand">{formatPrice(freeShippingRemaining)}</span> more for
                    free shipping!
                  </p>
                  <Progress value={progressPct} className="h-1.5" />
                </div>
              )}
              {freeShippingRemaining === 0 && (
                <div className="rounded-lg bg-green-100 p-3 text-center text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  You&apos;ve unlocked free shipping!
                </div>
              )}
              {items.map((item) => {
                const price = getEffectivePrice(item.variant)
                const lineTotal = price * item.quantity
                return (
                  <div key={item.id} className="flex gap-3 rounded-lg border bg-card p-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                      {item.product.images[0] && (
                        <img
                          src={item.product.images[0].url}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="truncate text-sm font-medium text-foreground hover:text-brand transition-colors"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {(item.variant.color || item.variant.size) && (
                        <p className="text-xs text-muted-foreground">
                          {[item.variant.color, item.variant.size].filter(Boolean).join(' / ')}
                        </p>
                      )}
                      {item.personalizationText && (
                        <p className="truncate text-xs italic text-muted-foreground">
                          &ldquo;{item.personalizationText}&rdquo;
                        </p>
                      )}
                      {item.giftWrap && (
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="secondary" className="text-[10px]">
                            Gift Wrap
                          </Badge>
                          {item.giftMessage && (
                            <p className="w-full truncate text-[10px] text-muted-foreground">
                              &ldquo;{item.giftMessage.slice(0, MAX_GIFT_MESSAGE_LENGTH)}&rdquo;
                            </p>
                          )}
                        </div>
                      )}
                      <div className="mt-1 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => item.quantity > 1 && updateQty({ id: item.id, quantity: item.quantity - 1 })}
                            disabled={item.quantity <= 1}
                            className="flex h-6 w-6 items-center justify-center rounded border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQty({ id: item.id, quantity: item.quantity + 1 })}
                            disabled={item.quantity >= item.variant.stock}
                            className="flex h-6 w-6 items-center justify-center rounded border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-foreground">{formatPrice(lineTotal)}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t p-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-lg font-bold text-foreground">{formatPrice(subtotal)}</span>
              </div>
              <Button asChild className="mb-2 w-full">
                <Link href="/checkout">Checkout</Link>
              </Button>
              <Button asChild variant="ghost" className="w-full">
                <Link href="/cart">View Cart</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
