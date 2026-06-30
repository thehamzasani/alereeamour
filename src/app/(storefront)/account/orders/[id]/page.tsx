'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatPrice, formatDate, getOrderStatusColor } from '@/lib/utils'

interface ReturnRequest {
  id: string
  reason: string
  status: string
  adminNote: string | null
  createdAt: string
}

interface OrderItem {
  id: string
  productId: string
  variantId: string
  quantity: number
  priceAtTime: number
  personalizationText: string | null
  giftMessage: string | null
  giftWrap: boolean
  product: { id: string; name: string; slug: string; images: { url: string }[] }
  variant: { id: string; color: string | null; size: string | null; material: string | null; sku: string }
  returnRequests: ReturnRequest[]
}

interface OrderDetail {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  paymentStatus: string
  subtotal: number
  shippingAmount: number
  codFee: number
  discountAmount: number
  total: number
  trackingNumber: string | null
  shippingAddress: Record<string, unknown>
  createdAt: string
  items: OrderItem[]
  returnRequests: ReturnRequest[]
}

const TIMELINE_STEPS = ['PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: 'Order Placed',
  PAID: 'Payment Confirmed',
  COD_PENDING: 'Order Placed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
}

function getTimelineStatus(orderStatus: string): { step: number; label: string } {
  if (orderStatus === 'COD_PENDING') return { step: 1, label: 'Order Placed' }
  const idx = TIMELINE_STEPS.indexOf(orderStatus)
  return { step: idx >= 0 ? idx + 1 : 0, label: STATUS_LABELS[orderStatus] ?? orderStatus }
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [returnDialogOpen, setReturnDialogOpen] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState('')
  const [returnReason, setReturnReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { data: orderRes, isLoading } = useQuery<{ success: boolean; data: OrderDetail }>({
    queryKey: ['order-detail', params.id],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${params.id}`)
      if (!res.ok) throw new Error('Failed to fetch order')
      return res.json()
    },
  })

  const submitReturn = async () => {
    if (!selectedItemId) {
      toast.error('Please select an item')
      return
    }
    if (returnReason.trim().length < 10) {
      toast.error('Reason must be at least 10 characters')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(`/api/orders/${params.id}/returns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderItemId: selectedItemId, reason: returnReason }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to submit return')
      toast.success('Return request submitted')
      queryClient.invalidateQueries({ queryKey: ['order-detail', params.id] })
      setReturnDialogOpen(false)
      setSelectedItemId('')
      setReturnReason('')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit return')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  if (!orderRes?.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-muted-foreground">Order not found</p>
        <Button variant="link" onClick={() => router.push('/account/orders')}>
          Back to orders
        </Button>
      </div>
    )
  }

  const order = orderRes.data
  const timeline = getTimelineStatus(order.status)
  const address = order.shippingAddress as Record<string, string>
  const eligibleItems = order.items.filter(
    (item) =>
      order.status === 'DELIVERED' &&
      !item.returnRequests.some((r) => r.status === 'REQUESTED' || r.status === 'APPROVED')
  )
  const hasPendingReturn = order.items.some((item) =>
    item.returnRequests.some((r) => r.status === 'REQUESTED' || r.status === 'APPROVED')
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push('/account/orders')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-bold text-foreground">{order.orderNumber}</h1>
            <Badge className={getOrderStatusColor(order.status)} variant="secondary">
              {order.status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed on {formatDate(order.createdAt)} &middot; {order.paymentMethod}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-4 font-display text-base font-semibold text-foreground">Order Timeline</h2>
            <div className="space-y-0">
              {['Order Placed', 'Payment Confirmed', 'Processing', 'Shipped', 'Delivered'].map(
                (stepLabel, index) => {
                  const isReached = index < timeline.step
                  const isCurrent = index === timeline.step - 1
                  return (
                    <div key={stepLabel} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isReached
                              ? 'bg-brand text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {isReached ? '✓' : index + 1}
                        </div>
                        {index < 4 && (
                          <div
                            className={`h-8 w-px ${
                              index < timeline.step - 1 ? 'bg-brand' : 'bg-border'
                            }`}
                          />
                        )}
                      </div>
                      <div className={`pb-6 ${isCurrent ? '' : ''}`}>
                        <p
                          className={`text-sm font-medium ${
                            isReached ? 'text-foreground' : 'text-muted-foreground'
                          }`}
                        >
                          {stepLabel}
                        </p>
                      </div>
                    </div>
                  )
                }
              )}
            </div>
            {order.trackingNumber && (
              <div className="mt-2 rounded-lg bg-brand-light/20 p-3 text-sm dark:bg-brand/10">
                <span className="font-medium text-foreground">Tracking:</span>{' '}
                <span className="text-muted-foreground">{order.trackingNumber}</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="mb-4 font-display text-base font-semibold text-foreground">Items</h2>
            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-3">
                  <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                    {item.product.images[0] && (
                      <img
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      SKU: {item.variant.sku}
                      {item.variant.color && ` / ${item.variant.color}`}
                      {item.variant.size && ` / ${item.variant.size}`}
                    </p>
                    {item.personalizationText && (
                      <p className="text-xs italic text-muted-foreground">
                        Engraving: {item.personalizationText}
                      </p>
                    )}
                    {item.giftMessage && (
                      <p className="text-xs text-muted-foreground">
                        🎁 Gift message: {item.giftMessage}
                      </p>
                    )}
                    {item.giftWrap && (
                      <span className="text-xs text-muted-foreground">🎁 Gift wrapped</span>
                    )}
                    {item.returnRequests.filter((r) => r.status === 'REQUESTED' || r.status === 'APPROVED').length > 0 && (
                      <p className="text-xs text-amber-600">
                        Return {item.returnRequests.find((r) => r.status === 'REQUESTED' || r.status === 'APPROVED')?.status.toLowerCase()}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatPrice(item.priceAtTime)}
                    </p>
                    <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-2 text-sm font-semibold text-foreground">Order Summary</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{formatPrice(order.shippingAmount)}</span>
              </div>
              {order.codFee > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>COD Fee</span>
                  <span>{formatPrice(order.codFee)}</span>
                </div>
              )}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold text-foreground">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-2 text-sm font-semibold text-foreground">Shipping Address</h3>
            <div className="space-y-0.5 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">
                {address.firstName} {address.lastName}
              </p>
              <p>{address.phone}</p>
              <p>{address.line1}</p>
              {address.line2 && <p>{address.line2}</p>}
              <p>
                {address.city}, {address.province}
              </p>
            </div>
          </div>

          {order.status === 'DELIVERED' && (
            <Dialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full border-destructive text-destructive hover:bg-destructive/10">
                  Request Return
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request a Return</DialogTitle>
                  <DialogDescription>
                    Select the item you want to return and tell us why.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Item</Label>
                    <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an item..." />
                      </SelectTrigger>
                      <SelectContent>
                        {eligibleItems.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.product.name}
                            {item.variant.color && ` (${item.variant.color})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Reason (min 10 characters)</Label>
                    <Textarea
                      placeholder="Tell us why you'd like to return this item..."
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground">
                      {returnReason.length}/10 characters minimum
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setReturnDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={submitReturn}
                    disabled={submitting || !selectedItemId || returnReason.trim().length < 10}
                  >
                    {submitting ? 'Submitting...' : 'Submit Return Request'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {hasPendingReturn && (
            <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
              A return request has been submitted for one or more items. We&apos;ll review it and get back to you.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
