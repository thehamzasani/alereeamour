import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { OrderStatus } from '@prisma/client'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const role = session.user.adminRole
    const isSuper = role === 'SUPER_ADMIN'
    const isManager = isSuper || role === 'MANAGER'
    const isStaff = isManager || role === 'STAFF'

    if (!isStaff) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const [pendingOrders, pendingReviews] = await Promise.all([
      db.order.count({ where: { status: 'PENDING_PAYMENT' } }),
      db.review.count({ where: { status: 'PENDING' } }),
    ])

    const common = { pendingOrders, pendingReviews }

    if (!isManager) {
      return NextResponse.json({ success: true, data: common })
    }

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(startOfDay)
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const paidStatuses: OrderStatus[] = ['PAID', 'DELIVERED', 'REFUNDED']

    const [
      revenueToday,
      revenueThisWeek,
      revenueThisMonth,
      totalOrdersToday,
      newCustomersThisWeek,
      revenueByDayRaw,
      ordersByStatus,
      topProducts,
      revenueByPaymentRaw,
    ] = await Promise.all([
      db.order.aggregate({
        _sum: { total: true },
        where: { status: { in: paidStatuses }, createdAt: { gte: startOfDay } },
      }),
      db.order.aggregate({
        _sum: { total: true },
        where: { status: { in: paidStatuses }, createdAt: { gte: startOfWeek } },
      }),
      db.order.aggregate({
        _sum: { total: true },
        where: { status: { in: paidStatuses }, createdAt: { gte: startOfMonth } },
      }),
      db.order.count({
        where: { createdAt: { gte: startOfDay } },
      }),
      db.user.count({
        where: { createdAt: { gte: startOfWeek } },
      }),
      db.order.findMany({
        where: { status: { in: paidStatuses }, createdAt: { gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) } },
        select: { total: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      }),
      db.order.groupBy({
        by: ['status'],
        _count: { id: true },
        where: { createdAt: { gte: startOfMonth } },
      }),
      db.product.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { salesCount: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          images: { take: 1, orderBy: { order: 'asc' }, select: { url: true } },
          salesCount: true,
          variants: { select: { price: true, salePrice: true, saleStart: true, saleEnd: true } },
        },
      }),
      db.order.groupBy({
        by: ['paymentMethod'],
        _sum: { total: true },
        where: { status: { in: paidStatuses }, createdAt: { gte: startOfMonth } },
      }),
    ])

    // Aggregate revenue by day (last 14 days)
    const revenueMap = new Map<string, number>()
    for (const order of revenueByDayRaw) {
      const dateStr = order.createdAt.toISOString().slice(0, 10)
      revenueMap.set(dateStr, (revenueMap.get(dateStr) ?? 0) + order.total)
    }
    const revenueByDay = Array.from(revenueMap.entries()).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue * 100) / 100,
    }))

    // Map top products with revenue estimate
    const topProductsMapped = topProducts.map((p) => {
      const cheapest = p.variants.reduce((min, v) => (v.price < min.price ? v : min), p.variants[0])
      const effectivePrice = cheapest.salePrice && new Date() >= (cheapest.saleStart ?? 0) && new Date() <= (cheapest.saleEnd ?? 0)
        ? cheapest.salePrice
        : cheapest.price
      return {
        id: p.id,
        name: p.name,
        image: p.images[0]?.url ?? null,
        salesCount: p.salesCount,
        revenue: Math.round(p.salesCount * effectivePrice * 100) / 100,
      }
    })

    // Aggregate revenue by payment method
    const revenueByPaymentMethod = revenueByPaymentRaw.map((r) => ({
      method: r.paymentMethod,
      total: Math.round((r._sum.total ?? 0) * 100) / 100,
    }))

    // Map orders by status
    const ordersByStatusMapped = ordersByStatus.map((r) => ({
      status: r.status,
      count: r._count.id,
    }))

    const data = {
      ...common,
      revenueToday: Math.round((revenueToday._sum.total ?? 0) * 100) / 100,
      revenueThisWeek: Math.round((revenueThisWeek._sum.total ?? 0) * 100) / 100,
      revenueThisMonth: Math.round((revenueThisMonth._sum.total ?? 0) * 100) / 100,
      totalOrdersToday,
      newCustomersThisWeek,
      revenueByDay,
      ordersByStatus: ordersByStatusMapped,
      topProducts: topProductsMapped,
      revenueByPaymentMethod,
    }

    return NextResponse.json({ success: true, data })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch stats' }, { status: 500 })
  }
}
