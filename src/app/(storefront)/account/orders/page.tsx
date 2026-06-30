'use client'

import { Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { Loader2, Package } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import EmptyState from '@/components/shared/EmptyState'
import { formatPrice, formatDate, getOrderStatusColor } from '@/lib/utils'

interface OrderSummary {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  total: number
  itemCount: number
  createdAt: string
  firstItem: { product: { name: string; slug: string; images: { url: string }[] } } | null
}

interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>}>
      <OrdersContent />
    </Suspense>
  )
}

function OrdersContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = parseInt(searchParams.get('page') ?? '1')
  const statusFilter = searchParams.get('status') ?? 'ALL'

  const filterTabs = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING_PAYMENT', label: 'Pending' },
    { value: 'PROCESSING', label: 'Processing' },
    { value: 'SHIPPED', label: 'Shipped' },
    { value: 'DELIVERED', label: 'Delivered' },
  ]

  const { data, isLoading } = useQuery({
    queryKey: ['user-orders', page, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page) })
      if (statusFilter !== 'ALL') params.set('status', statusFilter)
      const res = await fetch(`/api/orders?${params}`)
      if (!res.ok) throw new Error('Failed to fetch orders')
      return res.json() as Promise<{ data: OrderSummary[]; meta: PaginationMeta }>
    },
  })

  const setFilter = (value: string) => {
    const params = new URLSearchParams()
    if (value !== 'ALL') params.set('status', value)
    router.push(`/account/orders?${params}`)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">My Orders</h1>
        <p className="text-sm text-muted-foreground">Track and manage your orders</p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-border pb-px">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === tab.value
                ? 'border-b-2 border-brand text-brand'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
        </div>
      ) : (data?.data?.length ?? 0) > 0 ? (
        <div className="space-y-3">
          {data!.data.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent"
            >
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                {order.firstItem?.product.images[0] && (
                  <img
                    src={order.firstItem.product.images[0].url}
                    alt={order.firstItem.product.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{order.orderNumber}</p>
                <p className="text-xs text-muted-foreground">
                  {order.itemCount} item{order.itemCount !== 1 ? 's' : ''} &middot;{' '}
                  {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-foreground">{formatPrice(order.total)}</p>
                <Badge className={getOrderStatusColor(order.status)} variant="secondary">
                  {order.status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase())}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Start shopping to see your orders here."
          action={{ label: 'Browse Products', href: '/products' }}
        />
      )}

      {(data?.meta?.totalPages ?? 1) > 1 && (
        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            Page {data?.meta?.page ?? 1} of {data?.meta?.totalPages ?? 1}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={(data?.meta?.page ?? 1) <= 1}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString())
                params.set('page', String(Math.max(1, page - 1)))
                router.push(`/account/orders?${params}`)
              }}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={(data?.meta?.page ?? 1) >= (data?.meta?.totalPages ?? 1)}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString())
                params.set('page', String(page + 1))
                router.push(`/account/orders?${params}`)
              }}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
