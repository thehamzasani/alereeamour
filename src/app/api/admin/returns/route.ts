import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ITEMS_PER_PAGE } from '@/constants'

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
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const statusFilter = searchParams.get('status')

    const where: Record<string, unknown> = {}
    if (statusFilter && statusFilter !== 'ALL') {
      where.status = statusFilter
    }

    const [total, returns] = await Promise.all([
      db.returnRequest.count({ where }),
      db.returnRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          order: {
            select: {
              id: true,
              orderNumber: true,
              userId: true,
              guestName: true,
              guestEmail: true,
              user: { select: { id: true, name: true, email: true } },
            },
          },
          orderItem: {
            select: {
              id: true,
              product: { select: { id: true, name: true, images: { orderBy: { order: 'asc' }, take: 1 } } },
            },
          },
        },
      }),
    ])

    const data = returns.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      orderNumber: r.order.orderNumber,
      customerName: r.order.user?.name ?? r.order.guestName ?? r.order.guestEmail ?? 'Unknown',
      customerId: r.order.userId,
      orderItemId: r.orderItemId,
      productName: r.orderItem.product.name,
      productImage: r.orderItem.product.images[0]?.url ?? null,
      reason: r.reason,
      status: r.status,
      adminNote: r.adminNote,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }))

    return NextResponse.json({
      success: true,
      data,
      meta: {
        total,
        page,
        limit: ITEMS_PER_PAGE,
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch returns' }, { status: 500 })
  }
}
