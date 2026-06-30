import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

function getSessionId(request: NextRequest): string | null {
  const cookie = request.cookies.get('sessionId')
  return cookie?.value ?? null
}

function getCartWhere(session: { user: { id: string } } | null, sessionId: string | null) {
  if (session?.user?.id) return { userId: session.user.id }
  if (sessionId) return { sessionId }
  return null
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    const sessionId = getSessionId(request)
    const where = getCartWhere(session, sessionId)

    if (!where) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const item = await db.cartItem.findFirst({ where: { id: params.id, ...where } })
    if (!item) {
      return NextResponse.json({ success: false, error: 'Cart item not found' }, { status: 404 })
    }

    const body = await request.json()
    const { quantity } = body

    if (!quantity || quantity < 1) {
      return NextResponse.json({ success: false, error: 'Quantity must be at least 1' }, { status: 400 })
    }

    const variant = await db.productVariant.findUnique({ where: { id: item.variantId } })
    if (!variant) {
      return NextResponse.json({ success: false, error: 'Variant not found' }, { status: 404 })
    }

    if (quantity > variant.stock) {
      return NextResponse.json({ success: false, error: `Only ${variant.stock} available` }, { status: 400 })
    }

    const updated = await db.cartItem.update({
      where: { id: params.id },
      data: { quantity },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Cart PATCH error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update item' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    const sessionId = getSessionId(request)
    const where = getCartWhere(session, sessionId)

    if (!where) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const item = await db.cartItem.findFirst({ where: { id: params.id, ...where } })
    if (!item) {
      return NextResponse.json({ success: false, error: 'Cart item not found' }, { status: 404 })
    }

    await db.cartItem.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Cart DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Failed to remove item' }, { status: 500 })
  }
}
