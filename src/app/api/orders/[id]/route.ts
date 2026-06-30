import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' }, take: 1 } } },
            variant: { select: { id: true, color: true, size: true, material: true, sku: true, price: true } },
            returnRequests: {
              select: { id: true, reason: true, status: true, adminNote: true, createdAt: true, updatedAt: true },
            },
          },
        },
        returnRequests: {
          select: { id: true, orderItemId: true, reason: true, status: true, adminNote: true, createdAt: true, updatedAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({ success: true, data: order })
  } catch (error) {
    console.error('Order detail GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch order' }, { status: 500 })
  }
}
