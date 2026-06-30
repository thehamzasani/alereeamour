'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Package, Heart, MapPin, Settings, ShoppingBag, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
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

interface UserProfile {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  createdAt: string
  addresses: { id: string; firstName: string; lastName: string; line1: string; city: string; province: string; isDefault: boolean }[]
  _count: { orders: number; wishlistItems: number }
}

export default function AccountPage() {
  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const res = await fetch('/api/users/me')
      if (!res.ok) throw new Error('Failed to fetch profile')
      const json = await res.json()
      return json.data
    },
  })

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['user-orders-recent'],
    queryFn: async () => {
      const res = await fetch('/api/orders?page=1')
      if (!res.ok) throw new Error('Failed to fetch orders')
      const json = await res.json()
      return json.data as OrderSummary[]
    },
  })

  if (profileLoading || ordersLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  const recentOrders = orders?.slice(0, 3) ?? []
  const savedAddresses = profile?.addresses ?? []
  const stats = [
    { label: 'Total Orders', value: profile?._count.orders ?? 0, icon: ShoppingBag },
    { label: 'Wishlist', value: profile?._count.wishlistItems ?? 0, icon: Heart },
    { label: 'Saved Addresses', value: savedAddresses.length, icon: MapPin },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Welcome back, {profile?.name?.split(' ')[0] ?? 'there'}
        </h1>
        <p className="text-sm text-muted-foreground">{profile?.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-brand-light/30 p-2 dark:bg-brand/20">
                  <Icon className="h-4 w-4 text-brand" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground">Recent Orders</h2>
            <Link href="/account/orders" className="text-sm text-brand hover:underline">
              View All
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/orders/${order.id}`}
                  className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-brand-cream">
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
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">No orders yet</p>
              <Button asChild className="mt-3" size="sm">
                <Link href="/products">Start Shopping</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground">Addresses</h2>
            <Link href="/account/settings" className="text-sm text-brand hover:underline">
              Manage
            </Link>
          </div>

          {savedAddresses.length > 0 ? (
            <div className="space-y-2">
              {savedAddresses.slice(0, 2).map((addr) => (
                <div key={addr.id} className="rounded-xl border border-border bg-card p-3 text-sm">
                  <p className="font-medium text-foreground">
                    {addr.firstName} {addr.lastName}
                  </p>
                  <p className="text-muted-foreground">{addr.line1}</p>
                  <p className="text-muted-foreground">
                    {addr.city}, {addr.province}
                  </p>
                  {addr.isDefault && (
                    <Badge variant="outline" className="mt-1 text-[10px]">
                      Default
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
              No addresses saved
            </div>
          )}

          <Separator />

          <div className="space-y-2">
            <Link
              href="/account/orders"
              className="flex items-center gap-3 rounded-lg p-2 text-sm text-foreground transition-colors hover:bg-accent"
            >
              <Package className="h-4 w-4 text-muted-foreground" />
              My Orders
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-3 rounded-lg p-2 text-sm text-foreground transition-colors hover:bg-accent"
            >
              <Heart className="h-4 w-4 text-muted-foreground" />
              Wishlist
            </Link>
            <Link
              href="/account/settings"
              className="flex items-center gap-3 rounded-lg p-2 text-sm text-foreground transition-colors hover:bg-accent"
            >
              <Settings className="h-4 w-4 text-muted-foreground" />
              Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
