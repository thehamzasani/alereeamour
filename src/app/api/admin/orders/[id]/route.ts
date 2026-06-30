import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ORDER_STATUS_TRANSITIONS } from '@/constants'
import { sendOrderShippedEmail, sendOrderDeliveredEmail } from '@/lib/emails'

async function createAuditLog(adminId: string, action: string, targetId: string, note?: string) {
  await db.auditLog.create({
    data: { adminId, action, targetType: 'Order', targetId, note },
  })
}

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

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        address: {
          select: { id: true, firstName: true, lastName: true, phone: true, line1: true, line2: true, city: true, province: true },
        },
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' }, take: 1 } } },
            variant: { select: { id: true, color: true, size: true, material: true, sku: true, price: true } },
            returnRequests: {
              select: { id: true, reason: true, status: true, adminNote: true, createdAt: true },
            },
          },
        },
        returnRequests: {
          select: { id: true, orderItemId: true, reason: true, status: true, adminNote: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    const auditLogs = await db.auditLog.findMany({
      where: { targetType: 'Order', targetId: order.id },
      include: { admin: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: { ...order, auditLogs } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch order' }, { status: 500 })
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
    const { status: newStatus, trackingNumber, internalNote, paymentStatus } = body

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        items: { include: { variant: { select: { id: true, stock: true } } } },
        user: { select: { id: true, name: true, email: true } },
        returnRequests: { select: { status: true } },
      },
    })

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    // Validate status transition
    if (newStatus && newStatus !== order.status) {
      const allowed = ORDER_STATUS_TRANSITIONS[order.status]
      if (!allowed?.includes(newStatus)) {
        return NextResponse.json({
          success: false,
          error: `Invalid status transition: ${order.status} → ${newStatus}`,
        }, { status: 400 })
      }
    }

    // SHIPPED requires trackingNumber
    if (newStatus === 'SHIPPED' && !trackingNumber) {
      return NextResponse.json({
        success: false,
        error: 'Tracking number is required when marking order as Shipped',
      }, { status: 400 })
    }

    // REFUNDED requires internalNote
    if (newStatus === 'REFUNDED' && !internalNote?.trim()) {
      return NextResponse.json({
        success: false,
        error: 'Internal note is required when refunding an order',
      }, { status: 400 })
    }

    // Build update data
    const updateData: Record<string, unknown> = {}
    if (newStatus) updateData.status = newStatus
    if (trackingNumber) updateData.trackingNumber = trackingNumber
    if (internalNote !== undefined) updateData.internalNote = internalNote
    if (paymentStatus) updateData.paymentStatus = paymentStatus

    // Handle stock restoration for CANCELLED
    if (newStatus === 'CANCELLED') {
      await db.$transaction(
        order.items.map((item) =>
          db.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          })
        )
      )
    }

    // Handle stock restoration for REFUNDED (only if no COMPLETED return)
    if (newStatus === 'REFUNDED') {
      const hasCompletedReturn = order.returnRequests.some((r) => r.status === 'COMPLETED')
      if (!hasCompletedReturn) {
        await db.$transaction(
          order.items.map((item) =>
            db.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            })
          )
        )
      }
    }

    await db.order.update({
      where: { id: params.id },
      data: updateData,
    })

    // Audit logs
    const adminId = session.user.id!

    if (newStatus === 'SHIPPED') {
      await createAuditLog(adminId, 'ORDER_SHIPPED', order.id, `Tracking: ${trackingNumber}`)
      if (order.user) {
        await sendOrderShippedEmail(
          { orderNumber: order.orderNumber },
          { name: order.user.name, email: order.user.email },
          trackingNumber!
        )
      }
    } else if (newStatus === 'DELIVERED') {
      await createAuditLog(adminId, 'ORDER_DELIVERED', order.id)
      if (order.user) {
        await sendOrderDeliveredEmail(
          { orderNumber: order.orderNumber },
          { name: order.user.name, email: order.user.email }
        )
      }
    } else if (newStatus === 'CANCELLED') {
      await createAuditLog(adminId, 'ORDER_CANCELLED', order.id, internalNote ?? undefined)
    } else if (newStatus === 'REFUNDED') {
      await createAuditLog(adminId, 'ORDER_REFUNDED', order.id, internalNote)
    } else if (paymentStatus === 'PAID') {
      await createAuditLog(adminId, 'COD_COLLECTED', order.id)
    }

    // General status change audit log
    if (newStatus && newStatus !== order.status && !['SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].includes(newStatus)) {
      await createAuditLog(adminId, `ORDER_${newStatus}`, order.id)
    }

    return NextResponse.json({ success: true, data: { id: order.id } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update order' }, { status: 500 })
  }
}
