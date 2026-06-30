'use client'

import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatPrice, getPaymentStatusColor } from '@/lib/utils'
import { ORDER_STATUS_TRANSITIONS } from '@/constants'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import OrderStatusBadge from '@/components/admin/OrderStatusBadge'
import OrderTimeline from '@/components/admin/OrderTimeline'
import { Loader2, ArrowLeft, Printer, DollarSign } from 'lucide-react'

interface AuditLogEntry {
  id: string
  action: string
  note: string | null
  createdAt: string
  admin: { id: string; name: string; email: string }
}

interface ReturnRequestData {
  id: string
  orderItemId: string
  reason: string
  status: string
  adminNote: string | null
  createdAt: string
}

interface OrderItemData {
  id: string
  quantity: number
  priceAtTime: number
  personalizationText: string | null
  giftMessage: string | null
  giftWrap: boolean
  product: { id: string; name: string; slug: string; images: { url: string }[] }
  variant: { id: string; color: string | null; size: string | null; material: string | null; sku: string }
  returnRequests: ReturnRequestData[]
}

interface AddressFields {
  firstName?: string
  lastName?: string
  phone?: string
  line1?: string
  line2?: string | null
  city?: string
  province?: string
}

interface OrderDetail {
  id: string
  orderNumber: string
  userId: string | null
  guestEmail: string | null
  guestName: string | null
  paymentMethod: string
  paymentStatus: string
  status: string
  subtotal: number
  discountAmount: number
  shippingAmount: number
  codFee: number
  total: number
  couponCode: string | null
  giftCardCode: string | null
  giftCardDiscount: number
  trackingNumber: string | null
  internalNote: string | null
  shippingAddress: Record<string, unknown>
  shippingZone: string
  createdAt: string
  updatedAt: string
  user: { id: string; name: string; email: string; phone: string | null } | null
  address: { id: string; firstName: string; lastName: string; phone: string; line1: string; line2: string | null; city: string; province: string } | null
  items: OrderItemData[]
  returnRequests: ReturnRequestData[]
  auditLogs: AuditLogEntry[]
}

export default function AdminOrderDetail() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [updating, setUpdating] = useState(false)
  const [internalNoteText, setInternalNoteText] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  const { data, isLoading } = useQuery<{ success: boolean; data: OrderDetail }>({
    queryKey: ['admin-order', params.id],
    queryFn: () => fetch(`/api/admin/orders/${params.id}`).then((r) => r.json()),
  })

  const order = data?.data

  useEffect(() => {
    if (order) {
      setInternalNoteText(order.internalNote ?? '')
      setSelectedStatus(order.status)
    }
  }, [order])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Order not found</p>
        <Button asChild className="mt-4">
          <Link href="/admin/orders">Back to Orders</Link>
        </Button>
      </div>
    )
  }

  const allowedTransitions = ORDER_STATUS_TRANSITIONS[order.status] ?? []

  const handleStatusUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setUpdating(true)
    const form = e.currentTarget
    const formData = new FormData(form)
    const body: Record<string, unknown> = {}
    const newStatus = formData.get('newStatus') as string
    if (newStatus && newStatus !== order.status) body.status = newStatus
    const tracking = formData.get('trackingNumber') as string
    if (tracking) body.trackingNumber = tracking
    const note = formData.get('internalNote') as string
    if (note) body.internalNote = note

    if (Object.keys(body).length === 0) {
      setUpdating(false)
      return
    }

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Order updated successfully')
        queryClient.invalidateQueries({ queryKey: ['admin-order', order.id] })
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      } else {
        toast.error(json.error || 'Failed to update order')
      }
    } catch {
      toast.error('Failed to update order')
    } finally {
      setUpdating(false)
    }
  }

  const handleCODCollect = async () => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'PAID' }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Cash collected successfully')
        queryClient.invalidateQueries({ queryKey: ['admin-order', order.id] })
      } else {
        toast.error(json.error || 'Failed to update')
      }
    } catch {
      toast.error('Failed to update')
    } finally {
      setUpdating(false)
    }
  }

  const handleNoteSave = async () => {
    if (!internalNoteText.trim()) return
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ internalNote: internalNoteText }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Note saved')
        queryClient.invalidateQueries({ queryKey: ['admin-order', order.id] })
      }
    } catch {
      toast.error('Failed to save note')
    }
  }

  const showTrackingInput = selectedStatus === 'SHIPPED'
  const showNoteRequired = selectedStatus === 'REFUNDED'

  const variantLabel = (v: { color?: string | null; size?: string | null; material?: string | null }) =>
    [v.color, v.size, v.material].filter(Boolean).join(' / ')

  const addr = order.address ? (order.address as unknown as AddressFields)
    : typeof order.shippingAddress === 'object' && order.shippingAddress !== null
      ? (order.shippingAddress as AddressFields)
      : null

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/admin/orders')} className="h-8 w-8">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold text-foreground">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            Created {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="mr-1.5 h-4 w-4" />
          Print Invoice
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left — Items */}
        <div className="space-y-6 lg:col-span-2">
          {/* Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                      <th className="pb-2 pr-4">Product</th>
                      <th className="pb-2 pr-4">Variant</th>
                      <th className="pb-2 pr-4">Qty</th>
                      <th className="pb-2 pr-4">Price</th>
                      <th className="pb-2">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} className="border-b last:border-0">
                        <td className="py-2.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                              {item.product.images[0] ? (
                                <img
                                  src={item.product.images[0].url}
                                  alt={item.product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">N/A</div>
                              )}
                            </div>
                            <div>
                              <Link href={`/products/${item.product.slug}`} className="font-medium text-foreground hover:text-brand transition-colors">
                                {item.product.name}
                              </Link>
                              {item.personalizationText && (
                                <p className="text-xs italic text-muted-foreground">{item.personalizationText}</p>
                              )}
                              {item.giftWrap && (
                                <span className="text-xs">🎁 Gift wrapped</span>
                              )}
                              {item.giftMessage && (
                                <p className="text-xs text-muted-foreground">Message: {item.giftMessage}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 pr-4 text-muted-foreground">{variantLabel(item.variant) || '-'}</td>
                        <td className="py-2.5 pr-4">{item.quantity}</td>
                        <td className="py-2.5 pr-4 font-accent">{formatPrice(item.priceAtTime)}</td>
                        <td className="py-2.5 font-accent font-semibold">{formatPrice(item.priceAtTime * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="mt-4 space-y-1 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="text-green-600">-{formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{formatPrice(order.shippingAmount)}</span>
                </div>
                {order.codFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">COD Fee</span>
                    <span>{formatPrice(order.codFee)}</span>
                  </div>
                )}
                {order.giftCardDiscount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gift Card</span>
                    <span className="text-green-600">-{formatPrice(order.giftCardDiscount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="font-accent text-brand">{formatPrice(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return Requests */}
          {order.returnRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Return Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.returnRequests.map((rr) => (
                    <div key={rr.id} className="rounded-lg border p-3 text-sm">
                      <div className="mb-1 flex items-center gap-2">
                        <OrderStatusBadge status={rr.status} />
                        <span className="text-xs text-muted-foreground">{new Date(rr.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-muted-foreground">{rr.reason}</p>
                      {rr.adminNote && (
                        <p className="mt-1 text-xs text-muted-foreground">Note: {rr.adminNote}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Audit Log */}
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.auditLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 text-sm">
                    <div className="h-2 w-2 mt-1.5 shrink-0 rounded-full bg-brand" />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">
                        {log.admin.name}
                        <span className="font-normal text-muted-foreground"> — {log.action.replace(/_/g, ' ')}</span>
                      </p>
                      {log.note && <p className="text-xs text-muted-foreground">{log.note}</p>}
                      <p className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {order.auditLogs.length === 0 && (
                  <p className="text-sm text-muted-foreground">No audit entries yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right — Info & Actions */}
        <div className="space-y-6">
          {/* Order Info */}
          <Card>
            <CardHeader>
              <CardTitle>Order Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Number</span>
                <span className="font-medium">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                  {order.paymentMethod} — {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Zone</span>
                <span>{order.shippingZone.replace(/_/g, ' ')}</span>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tracking</span>
                  <span className="font-medium">{order.trackingNumber}</span>
                </div>
              )}
              {order.couponCode && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Coupon</span>
                  <span className="font-medium">{order.couponCode}</span>
                </div>
              )}
              {order.giftCardCode && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gift Card</span>
                  <span className="font-medium">{order.giftCardCode}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer */}
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              {order.user ? (
                <div className="space-y-1">
                  <Link href={`/admin/customers/${order.user.id}`} className="font-medium text-brand hover:underline">
                    {order.user.name}
                  </Link>
                  <p className="text-muted-foreground">{order.user.email}</p>
                  {order.user.phone && <p className="text-muted-foreground">{order.user.phone}</p>}
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="font-medium">{order.guestName || 'Guest'}</p>
                  <p className="text-muted-foreground">{order.guestEmail}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              {typeof addr === 'object' && addr !== null && (
                <div className="space-y-1">
                  {'firstName' in addr && (
                    <p className="font-medium">
                      {String(addr.firstName)} {String(addr.lastName ?? '')}
                    </p>
                  )}
                  {'line1' in addr && <p>{String(addr.line1)}</p>}
                  {'line2' in addr && addr.line2 && <p>{String(addr.line2)}</p>}
                  <p>
                    {String(addr.city ?? '')}{addr.province ? `, ${String(addr.province)}` : ''}
                  </p>
                  {'phone' in addr && <p className="text-muted-foreground">{String(addr.phone)}</p>}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline order={order} />
            </CardContent>
          </Card>

          {/* Status Update */}
          {allowedTransitions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Update Status</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleStatusUpdate} className="space-y-4">
                  <div>
                    <Label>New Status</Label>
                    <Select
                      value={selectedStatus}
                      onValueChange={(v) => setSelectedStatus(v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {allowedTransitions.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {showTrackingInput && (
                    <div>
                      <Label>Tracking Number *</Label>
                      <Input name="trackingNumber" placeholder="e.g. TCS-1234567890" required />
                    </div>
                  )}

                  {showNoteRequired && (
                    <div>
                      <Label>Refund Note *</Label>
                      <Textarea name="internalNote" placeholder="Amount, reason, reference number" required />
                    </div>
                  )}

                  <Button type="submit" disabled={updating} className="w-full">
                    {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Update Status
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Mark Cash Collected (COD) */}
          {order.paymentMethod === 'COD' && order.paymentStatus !== 'PAID' && (
            <Button
              onClick={handleCODCollect}
              disabled={updating}
              variant="outline"
              className="w-full border-amber-400 text-amber-600 hover:bg-amber-50"
            >
              <DollarSign className="mr-1.5 h-4 w-4" />
              Mark Cash Collected
            </Button>
          )}

          {/* Internal Note */}
          <Card>
            <CardHeader>
              <CardTitle>Internal Note</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={internalNoteText}
                onChange={(e) => setInternalNoteText(e.target.value)}
                placeholder="Add internal note..."
                rows={3}
              />
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={handleNoteSave}
                disabled={internalNoteText === (order.internalNote ?? '')}
              >
                Save Note
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
