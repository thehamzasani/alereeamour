import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { mergeGuestCart } from '@/lib/cart'
import { db } from '@/lib/db'

const CART_INCLUDE = {
  product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' as const }, take: 1 } } },
  variant: { select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const cookie = request.cookies.get('sessionId')
    const sessionId = cookie?.value

    if (!sessionId) {
      // No guest cart to merge
      const items = await db.cartItem.findMany({
        where: { userId: session.user.id },
        include: CART_INCLUDE,
        orderBy: { createdAt: 'asc' },
      })
      const subtotal = items.reduce((sum, item) => {
        const price = item.variant.salePrice && (!item.variant.saleStart || new Date() >= item.variant.saleStart) && (!item.variant.saleEnd || new Date() <= item.variant.saleEnd)
          ? item.variant.salePrice
          : item.variant.price
        return sum + price * item.quantity
      }, 0)
      return NextResponse.json({ success: true, data: { items, subtotal, count: items.length } })
    }

    await mergeGuestCart(session.user.id, sessionId)

    const items = await db.cartItem.findMany({
      where: { userId: session.user.id },
      include: CART_INCLUDE,
      orderBy: { createdAt: 'asc' },
    })
    const subtotal = items.reduce((sum, item) => {
      const price = item.variant.salePrice && (!item.variant.saleStart || new Date() >= item.variant.saleStart) && (!item.variant.saleEnd || new Date() <= item.variant.saleEnd)
        ? item.variant.salePrice
        : item.variant.price
      return sum + price * item.quantity
    }, 0)

    // Clear sessionId cookie
    const response = NextResponse.json({ success: true, data: { items, subtotal, count: items.length } })
    response.cookies.set('sessionId', '', { maxAge: 0, path: '/' })
    return response
  } catch (error) {
    console.error('Cart merge error:', error)
    return NextResponse.json({ success: false, error: 'Failed to merge cart' }, { status: 500 })
  }
}
