import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { orderItemId, reason } = body

    if (!orderItemId) {
      return NextResponse.json({ success: false, error: 'orderItemId is required' }, { status: 400 })
    }

    if (!reason || reason.trim().length < 10) {
      return NextResponse.json({ success: false, error: 'Reason must be at least 10 characters' }, { status: 400 })
    }

    const order = await db.order.findUnique({
      where: { id: params.id },
      include: { items: { where: { id: orderItemId }, take: 1 } },
    })

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    if (order.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    if (order.status !== 'DELIVERED') {
      return NextResponse.json({ success: false, error: 'Returns are only allowed for delivered orders' }, { status: 400 })
    }

    const orderItem = order.items[0]
    if (!orderItem) {
      return NextResponse.json({ success: false, error: 'Order item not found' }, { status: 404 })
    }

    const existingReturn = await db.returnRequest.findFirst({
      where: {
        orderItemId,
        status: { in: ['REQUESTED', 'APPROVED'] },
      },
    })

    if (existingReturn) {
      return NextResponse.json({ success: false, error: 'A return request already exists for this item' }, { status: 400 })
    }

    const returnRequest = await db.returnRequest.create({
      data: {
        orderId: params.id,
        orderItemId,
        reason: reason.trim(),
        status: 'REQUESTED',
      },
    })

    return NextResponse.json({ success: true, data: { returnRequest } }, { status: 201 })
  } catch (error) {
    console.error('Return POST error:', error)
    return NextResponse.json({ success: false, error: 'Failed to submit return request' }, { status: 500 })
  }
}
