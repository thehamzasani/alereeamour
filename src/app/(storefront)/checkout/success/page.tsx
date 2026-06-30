import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import { Button } from '@/components/ui/button'
import CheckoutSuccessClient from './CheckoutSuccessClient'
import { formatPrice } from '@/lib/utils'

interface PageProps {
  searchParams: { orderId?: string; method?: string; orderNumber?: string }
}

const ZONE_LABELS: Record<string, string> = {
  LAHORE: 'Lahore',
  OTHER_PUNJAB: 'Other Punjab',
  KARACHI: 'Karachi',
  OTHER_SINDH: 'Other Sindh',
  KPK: 'Khyber Pakhtunkhwa',
  BALOCHISTAN: 'Balochistan',
  AJK: 'Azad Kashmir',
  OTHER: 'Other Regions',
}

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { orderId } = searchParams

  if (!orderId) notFound()

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' }, take: 1 } } },
          variant: { select: { id: true, color: true, size: true, material: true, price: true } },
        },
      },
    },
  })

  if (!order) notFound()

  const shippingZoneLabel = ZONE_LABELS[order.shippingZone] ?? order.shippingZone
  const shippingRate = await db.shippingRate.findUnique({ where: { zone: order.shippingZone } })
  const estimatedDays = shippingRate?.estimatedDays ?? '5-7 business days'

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <CheckoutSuccessClient />

      <div className="mb-8 flex justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
          style={{ animation: 'checkmarkPop 0.5s ease-out' }}
        >
          <svg className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>

      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Order Confirmed! 🎉</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you for your order. We&apos;ll send you a confirmation email shortly.
        </p>
      </div>

      {/* Order number */}
      <div className="mt-8 rounded-lg border bg-card p-6 text-center">
        <p className="text-xs text-muted-foreground">Order Number</p>
        <p className="mt-1 font-accent text-2xl font-bold text-brand">{order.orderNumber}</p>
      </div>

      {/* Details grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Payment Method</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {order.paymentMethod === 'PAYFAST' ? 'PayFast (Online)' : 'Cash on Delivery'}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Estimated Delivery</p>
          <p className="mt-1 text-sm font-medium text-foreground">{estimatedDays}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Shipping to</p>
          <p className="mt-1 text-sm font-medium text-foreground">{shippingZoneLabel}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Total Charged</p>
          <p className="mt-1 font-accent text-lg font-bold text-foreground">{formatPrice(order.total)}</p>
        </div>
      </div>

      {/* Items */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold text-foreground">Items Ordered ({order.items.length})</h3>
        <div className="space-y-3">
          {order.items.map((item) => {
            const itemPrice = item.priceAtTime
            const image = item.product.images[0]
            return (
              <div key={item.id} className="flex items-start gap-3 rounded-lg border bg-card p-3">
                {image && (
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    <img src={image.url} alt={item.product.name} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="text-sm font-medium text-foreground hover:text-brand transition-colors line-clamp-2"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-[10px] text-muted-foreground">
                    {[item.variant.color, item.variant.size, item.variant.material].filter(Boolean).join(' / ') || '—'}
                  </p>
                  {item.personalizationText && (
                    <p className="text-xs italic text-muted-foreground">&ldquo;{item.personalizationText}&rdquo;</p>
                  )}
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(itemPrice)}</p>
                </div>
                <p className="shrink-0 font-accent text-sm font-semibold text-foreground">
                  {formatPrice(itemPrice * item.quantity)}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild className="flex-1">
          <Link href="/products">Continue Shopping</Link>
        </Button>
        <Button asChild variant="outline" className="flex-1">
          <Link href={order.userId ? `/account/orders/${order.id}` : '/products'}>
            Track Your Order
          </Link>
        </Button>
      </div>
    </div>
  )
}
