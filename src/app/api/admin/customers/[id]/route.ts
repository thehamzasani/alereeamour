import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ITEMS_PER_PAGE } from '@/constants'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(session.user.adminRole)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const user = await db.user.findUnique({
      where: { id: params.id },
      include: {
        addresses: {
          select: { id: true, firstName: true, lastName: true, phone: true, line1: true, line2: true, city: true, province: true, isDefault: true },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: ITEMS_PER_PAGE,
          include: {
            items: { select: { id: true } },
          },
        },
        wishlistItems: { select: { id: true } },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            product: { select: { id: true, name: true, slug: true } },
          },
        },
        _count: { select: { orders: true, wishlistItems: true, reviews: true } },
      },
    })

    if (!user) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 })
    }

    const ordersMapped = user.orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      total: o.total,
      paymentMethod: o.paymentMethod,
      itemCount: o.items.length,
      createdAt: o.createdAt,
    }))

    const auditLogs = await db.auditLog.findMany({
      where: { targetType: 'User', targetId: params.id },
      include: { admin: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        phone: user.phone,
        isActive: user.isActive,
        createdAt: user.createdAt,
        addresses: user.addresses,
        orders: ordersMapped,
        totalOrders: user._count.orders,
        wishlistCount: user._count.wishlistItems,
        reviewCount: user._count.reviews,
        reviews: user.reviews,
        auditLogs,
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch customer' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const { action, note } = body

    const user = await db.user.findUnique({ where: { id: params.id } })
    if (!user) {
      return NextResponse.json({ success: false, error: 'Customer not found' }, { status: 404 })
    }

    if (action === 'ban') {
      if (!user.isActive) {
        return NextResponse.json({ success: false, error: 'Customer is already banned' }, { status: 400 })
      }
      await db.user.update({
        where: { id: params.id },
        data: { isActive: false },
      })
      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'CUSTOMER_BANNED',
          targetType: 'User',
          targetId: params.id,
          note: note ?? null,
        },
      })
      return NextResponse.json({ success: true, data: { isActive: false } })
    }

    if (action === 'unban') {
      if (user.isActive) {
        return NextResponse.json({ success: false, error: 'Customer is not banned' }, { status: 400 })
      }
      await db.user.update({
        where: { id: params.id },
        data: { isActive: true },
      })
      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'CUSTOMER_UNBANNED',
          targetType: 'User',
          targetId: params.id,
          note: note ?? null,
        },
      })
      return NextResponse.json({ success: true, data: { isActive: true } })
    }

    if (action === 'updateNote') {
      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'CUSTOMER_NOTE_UPDATED',
          targetType: 'User',
          targetId: params.id,
          note: note ?? null,
        },
      })
      return NextResponse.json({ success: true, data: { noted: true } })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update customer' }, { status: 500 })
  }
}
