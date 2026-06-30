import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { formatPrice, getOrderStatusColor } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import StatsCard from '@/components/admin/StatsCard'
import { DollarSign, ShoppingCart, Clock, Users } from 'lucide-react'
import DashboardCharts from './DashboardCharts'

export default async function AdminDashboard() {
  const session = await auth()

  if (!session?.user?.adminRole) {
    redirect('/login?callbackUrl=/admin')
  }

  const role = session.user.adminRole
  const isSuper = role === 'SUPER_ADMIN'
  const isManager = isSuper || role === 'MANAGER'
  const isStaff = isManager || role === 'STAFF'

  if (!isStaff) {
    redirect('/')
  }

  try {
    const [pendingOrders, pendingReviews, recentOrders] = await Promise.all([
      db.order.count({ where: { status: 'PENDING_PAYMENT' } }),
      db.review.count({ where: { status: 'PENDING' } }),
      db.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          items: { take: 1, include: { product: { select: { name: true } } } },
        },
      }),
    ])

    if (!isManager) {
      return (
        <div>
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, {session.user.name}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              label="Pending Orders"
              value={pendingOrders}
              icon={Clock}
              iconColor="#C2185B"
            />
          </div>
          <div className="mt-6">
            <Button asChild>
              <Link href="/admin/orders">Go to Orders</Link>
            </Button>
          </div>
        </div>
      )
    }

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(startOfDay)
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())

    const [revenueToday, totalOrdersToday, newCustomersThisWeek] = await Promise.all([
      db.order.aggregate({
        _sum: { total: true },
        where: { status: { in: ['PAID', 'DELIVERED', 'REFUNDED'] }, createdAt: { gte: startOfDay } },
      }),
      db.order.count({ where: { createdAt: { gte: startOfDay } } }),
      db.user.count({ where: { createdAt: { gte: startOfWeek } } }),
    ])

    const stats = {
      pendingOrders,
      pendingReviews,
      revenueToday: Math.round((revenueToday._sum.total ?? 0) * 100) / 100,
      totalOrdersToday,
      newCustomersThisWeek,
    }

    return (
      <div>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, {session.user.name}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            label="Revenue Today"
            value={formatPrice(stats.revenueToday)}
            icon={DollarSign}
            iconColor="#4CAF82"
          />
          <StatsCard
            label="Orders Today"
            value={stats.totalOrdersToday}
            icon={ShoppingCart}
            iconColor="#C2185B"
          />
          <StatsCard
            label="Pending Orders"
            value={stats.pendingOrders}
            change={stats.pendingOrders > 5 ? `${stats.pendingOrders} orders` : undefined}
            changeType={stats.pendingOrders > 5 ? 'up' : 'neutral'}
            icon={Clock}
            iconColor="#F59E0B"
          />
          <StatsCard
            label="New Customers (Week)"
            value={stats.newCustomersThisWeek}
            icon={Users}
            iconColor="#7B1FA2"
          />
        </div>

        {/* Charts */}
        <DashboardCharts />

        {/* Recent Orders */}
        <div className="mt-6 rounded-xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground">Recent Orders</h2>
            <Button asChild variant="link" size="sm" className="text-brand">
              <Link href="/admin/orders">View All</Link>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                  <th className="pb-2 pr-4">Order</th>
                  <th className="pb-2 pr-4">Customer</th>
                  <th className="pb-2 pr-4">Items</th>
                  <th className="pb-2 pr-4">Total</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-foreground">
                      <Link href={`/admin/orders/${order.id}`} className="hover:text-brand transition-colors">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      {order.user?.name || order.guestName || order.guestEmail || 'Guest'}
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      {order.items[0]?.product.name ?? 'N/A'}
                      {order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-foreground">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-2.5">
                      <Badge className={getOrderStatusColor(order.status)}>
                        {order.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  } catch {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Failed to load dashboard data.</p>
        <Button asChild className="mt-4">
          <Link href="/admin">Retry</Link>
        </Button>
      </div>
    )
  }
}
