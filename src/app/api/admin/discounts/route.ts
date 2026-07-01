import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { couponCreateSchema } from '@/lib/validations/coupon'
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

    const [total, coupons] = await Promise.all([
      db.coupon.count(),
      db.coupon.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          _count: { select: { usages: true } },
        },
      }),
    ])

    const couponIds = coupons.map((c) => c.id)
    const usageUserCounts = await db.couponUsage.groupBy({
      by: ['couponId'],
      where: { couponId: { in: couponIds } },
      _count: { userId: true },
    })
    const usageUserMap = new Map(usageUserCounts.map((u) => [u.couponId, u._count.userId]))

    const data = coupons.map((coupon) => ({
      id: coupon.id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount,
      perUserLimit: coupon.perUserLimit,
      totalLimit: coupon.totalLimit,
      usageCount: coupon.usageCount,
      uniqueUserCount: usageUserMap.get(coupon.id) ?? 0,
      expiresAt: coupon.expiresAt,
      isActive: coupon.isActive,
      scope: coupon.scope,
      createdAt: coupon.createdAt,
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
    return NextResponse.json({ success: false, error: 'Failed to fetch discounts' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = couponCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const { code, type, value, minOrderAmount, perUserLimit, totalLimit, expiresAt, isActive, scope } = parsed.data

    const existing = await db.coupon.findUnique({ where: { code } })
    if (existing) {
      return NextResponse.json({ success: false, error: 'A coupon with this code already exists' }, { status: 409 })
    }

    const coupon = await db.coupon.create({
      data: {
        code,
        type,
        value,
        minOrderAmount: minOrderAmount ?? null,
        perUserLimit: perUserLimit ?? null,
        totalLimit: totalLimit ?? null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive,
        scope: scope ?? null,
      },
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'COUPON_CREATED',
        targetType: 'Coupon',
        targetId: coupon.id,
        note: `Created coupon "${code}" (${type}: ${value})`,
      },
    })

    return NextResponse.json({ success: true, data: { id: coupon.id } }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to create coupon' }, { status: 500 })
  }
}
