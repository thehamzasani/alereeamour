import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ITEMS_PER_PAGE } from '@/constants'
import { Prisma } from '@prisma/client'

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
    const q = searchParams.get('q')
    const tag = searchParams.get('tag')

    const where: Prisma.UserWhereInput = {}

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [total, users] = await Promise.all([
      db.user.count({ where }),
      db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          orders: {
            select: { id: true, total: true, status: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
          },
          _count: { select: { orders: true } },
        },
      }),
    ])

    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)

    const mapped = users
      .map((user) => {
        const paidOrders = user.orders.filter(
          (o) => o.status === 'PAID' || o.status === 'DELIVERED'
        )
        const totalSpent = paidOrders.reduce((sum, o) => sum + o.total, 0)
        const lastOrderDate = user.orders[0]?.createdAt ?? null
        const orderCount = user._count.orders

        // Auto-tagging
        let autoTag: string | null = null
        if (orderCount > 0 && totalSpent > 10000) {
          autoTag = 'VIP'
        } else if (lastOrderDate && lastOrderDate < sixtyDaysAgo) {
          autoTag = 'AT_RISK'
        } else if (user.createdAt > sevenDaysAgo) {
          autoTag = 'NEW'
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          phone: user.phone,
          isActive: user.isActive,
          orderCount,
          totalSpent,
          lastOrderDate,
          autoTag,
          createdAt: user.createdAt,
        }
      })
      .filter((user) => {
        if (!tag || tag === 'ALL') return true
        return user.autoTag === tag
      })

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
    return NextResponse.json({ success: false, error: 'Failed to fetch customers' }, { status: 500 })
  }
}
