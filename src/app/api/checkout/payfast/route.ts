import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { buildPayFastPayload, PAYFAST_URL } from '@/lib/payfast'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { orderId } = body

    if (!orderId) {
      return NextResponse.json({ success: false, error: 'orderId is required' }, { status: 400 })
    }

    const order = await db.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    if (order.userId && order.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const payload = buildPayFastPayload(order, {
      name: session.user.name ?? 'Customer',
      email: session.user.email ?? '',
    })

    return NextResponse.json({
      success: true,
      data: {
        payfastUrl: PAYFAST_URL,
        payload,
      },
    })
  } catch (error) {
    console.error('PayFast payload error:', error)
    return NextResponse.json({ success: false, error: 'Failed to build payment payload' }, { status: 500 })
  }
}
