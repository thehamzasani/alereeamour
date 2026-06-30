import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'
import { ITEMS_PER_PAGE } from '@/constants'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const statusFilter = searchParams.get('status')

    const where: Prisma.OrderWhereInput = { userId: session.user.id }
    if (statusFilter && statusFilter !== 'ALL') {
      where.status = statusFilter as Prisma.OrderWhereInput['status']
    }

    const [total, orders] = await Promise.all([
      db.order.count({ where }),
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          items: {
            take: 1,
            include: {
              product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' }, take: 1 } } },
            },
          },
          _count: { select: { items: true } },
        },
      }),
    ])

    const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

    return NextResponse.json({
      success: true,
      data: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        total: o.total,
        itemCount: o._count.items,
        firstItem: o.items[0] ?? null,
        createdAt: o.createdAt,
      })),
      meta: { total, page, limit: ITEMS_PER_PAGE, totalPages },
    })
  } catch (error) {
    console.error('Orders GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 })
  }
}
