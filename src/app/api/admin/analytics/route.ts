import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { OrderStatus } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const dateFrom = searchParams.get('dateFrom') ?? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    const dateTo = searchParams.get('dateTo') ?? new Date().toISOString().slice(0, 10)

    const fromDate = new Date(dateFrom)
    const toDate = new Date(dateTo)
    toDate.setHours(23, 59, 59, 999)

    const paidStatuses: OrderStatus[] = ['PAID', 'DELIVERED', 'REFUNDED']

    // Sales data
    const paidOrders = await db.order.findMany({
      where: { status: { in: paidStatuses }, createdAt: { gte: fromDate, lte: toDate } },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    })

    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0)
    const orderCount = paidOrders.length
    const avgOrderValue = orderCount > 0 ? totalRevenue / orderCount : 0

    const revenueMap = new Map<string, number>()
    for (const order of paidOrders) {
      const dateStr = order.createdAt.toISOString().slice(0, 10)
      revenueMap.set(dateStr, (revenueMap.get(dateStr) ?? 0) + order.total)
    }
    const revenueByDay = Array.from(revenueMap.entries()).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue * 100) / 100,
    }))

    // Products
    const allProducts = await db.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { salesCount: 'desc' },
      take: 20,
      select: {
        id: true, name: true, salesCount: true,
        images: { take: 1, orderBy: { order: 'asc' }, select: { url: true } },
        variants: { select: { price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
      },
    })

    const bestSellers = allProducts.slice(0, 10).map((p) => {
      const cheapest = p.variants.reduce((min, v) => (v.price < min.price ? v : min), p.variants[0])
      const effectivePrice = cheapest.salePrice && new Date() >= (cheapest.saleStart ?? 0) && new Date() <= (cheapest.saleEnd ?? 0)
        ? cheapest.salePrice : cheapest.price
      return {
        id: p.id,
        name: p.name,
        image: p.images[0]?.url ?? null,
        salesCount: p.salesCount,
        revenue: Math.round(p.salesCount * effectivePrice * 100) / 100,
        stock: 0,
      }
    })

    const worstPerformers = [...allProducts]
      .sort((a, b) => {
        const aStock = a.variants.reduce((s, v) => s + v.stock, 0)
        const bStock = b.variants.reduce((s, v) => s + v.stock, 0)
        return bStock - aStock
      })
      .slice(0, 10)
      .map((p) => ({
        id: p.id,
        name: p.name,
        image: p.images[0]?.url ?? null,
        salesCount: p.salesCount,
        revenue: 0,
        stock: p.variants.reduce((s, v) => s + v.stock, 0),
      }))

    // Customer data
    const customers = await db.user.findMany({
      where: { orders: { some: { createdAt: { gte: fromDate, lte: toDate } } } },
      select: {
        id: true, name: true, email: true, createdAt: true,
        orders: {
          where: { status: { in: paidStatuses } },
          select: { total: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
      take: 50,
    })

    const customerRows = customers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      totalSpent: u.orders.reduce((s, o) => s + o.total, 0),
      orderCount: u.orders.length,
      lastOrderDate: u.orders[0]?.createdAt.toISOString() ?? null,
    })).sort((a, b) => b.totalSpent - a.totalSpent)

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const newCount = await db.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } })
    const returnCount = customers.filter((u) => u.createdAt < thirtyDaysAgo).length

    // Abandoned carts
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
    const abandonedCartItems = await db.cartItem.findMany({
      where: { createdAt: { lt: oneHourAgo } },
      include: {
        user: { select: { email: true } },
        variant: { select: { price: true, salePrice: true, saleStart: true, saleEnd: true } },
      },
    })

    const cartMap = new Map<string, { id: string; email: string | null; itemCount: number; cartValue: number; createdAt: string }>()
    for (const item of abandonedCartItems) {
      const key = item.userId ?? item.sessionId ?? 'unknown'
      const effectivePrice = item.variant.salePrice && new Date() >= (item.variant.saleStart ?? 0) && new Date() <= (item.variant.saleEnd ?? 0)
        ? item.variant.salePrice : item.variant.price
      const existing = cartMap.get(key)
      if (existing) {
        existing.itemCount += item.quantity
        existing.cartValue += effectivePrice * item.quantity
      } else {
        cartMap.set(key, {
          id: key,
          email: item.user?.email ?? null,
          itemCount: item.quantity,
          cartValue: effectivePrice * item.quantity,
          createdAt: item.createdAt.toISOString(),
        })
      }
    }
    const abandonedCarts = Array.from(cartMap.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      success: true,
      data: {
        sales: {
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          orderCount,
          avgOrderValue: Math.round(avgOrderValue * 100) / 100,
          revenueByDay,
        },
        bestSellers,
        worstPerformers,
        customers: customerRows,
        customerPie: [
          { name: 'New', value: newCount },
          { name: 'Returning', value: Math.max(1, returnCount) },
        ],
        abandonedCarts,
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
