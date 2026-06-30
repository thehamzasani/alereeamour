import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'
import { ITEMS_PER_PAGE } from '@/constants'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const role = session.user.adminRole
    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const status = searchParams.get('status')
    const paymentMethod = searchParams.get('paymentMethod')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const q = searchParams.get('q')

    const where: Prisma.OrderWhereInput = {}

    if (status && status !== 'ALL') {
      where.status = status as Prisma.OrderWhereInput['status']
    }

    if (paymentMethod && paymentMethod !== 'ALL') {
      where.paymentMethod = paymentMethod as Prisma.OrderWhereInput['paymentMethod']
    }

    if (dateFrom) {
      where.createdAt = { ...(where.createdAt as Prisma.DateTimeFilter ?? {}), gte: new Date(dateFrom) }
    }

    if (dateTo) {
      const endDate = new Date(dateTo)
      endDate.setHours(23, 59, 59, 999)
      where.createdAt = { ...(where.createdAt as Prisma.DateTimeFilter ?? {}), lte: endDate }
    }

    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { guestName: { contains: q, mode: 'insensitive' } },
        { guestEmail: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [total, orders] = await Promise.all([
      db.order.count({ where }),
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: { select: { id: true } },
        },
      }),
    ])

    const mapped = orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.user?.name ?? order.guestName ?? order.guestEmail ?? 'Guest',
      customerEmail: order.user?.email ?? order.guestEmail ?? null,
      customerId: order.user?.id ?? null,
      itemCount: order.items.length,
      total: order.total,
      paymentMethod: order.paymentMethod,
      status: order.status,
      shippingZone: order.shippingZone,
      createdAt: order.createdAt,
    }))

    return NextResponse.json({
      success: true,
      data: mapped,
      meta: {
        total,
        page,
        limit: ITEMS_PER_PAGE,
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 })
  }
}
