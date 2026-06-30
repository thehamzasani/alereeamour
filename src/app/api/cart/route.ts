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

const CART_INCLUDE = {
  product: { select: { id: true, name: true, slug: true, images: { orderBy: { order: 'asc' as const }, take: 1 } } },
  variant: { select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    const sessionId = getSessionId(request)
    const where = getCartWhere(session, sessionId)

    if (!where) {
      return NextResponse.json({ success: true, data: { items: [], subtotal: 0, count: 0 } })
    }

    const items = await db.cartItem.findMany({ where, include: CART_INCLUDE, orderBy: { createdAt: 'asc' } })

    const subtotal = items.reduce((sum, item) => {
      const price = item.variant.salePrice && (!item.variant.saleStart || new Date() >= item.variant.saleStart) && (!item.variant.saleEnd || new Date() <= item.variant.saleEnd)
        ? item.variant.salePrice
        : item.variant.price
      return sum + price * item.quantity
    }, 0)

    return NextResponse.json({
      success: true,
      data: { items, subtotal, count: items.length },
    })
  } catch (error) {
    console.error('Cart GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch cart' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    const sessionId = getSessionId(request)
    const where = getCartWhere(session, sessionId)

    if (!where) {
      return NextResponse.json({ success: false, error: 'No session' }, { status: 401 })
    }

    const body = await request.json()
    const { productId, variantId, quantity = 1, personalizationText, giftWrap } = body

    if (!productId || !variantId) {
      return NextResponse.json({ success: false, error: 'productId and variantId are required' }, { status: 400 })
    }

    const variant = await db.productVariant.findUnique({ where: { id: variantId } })
    if (!variant) {
      return NextResponse.json({ success: false, error: 'Variant not found' }, { status: 404 })
    }

    const qty = Math.max(1, Math.min(quantity ?? 1, variant.stock))

    // Upsert on 4-tuple
    const existing = await db.cartItem.findFirst({
      where: {
        ...where,
        productId,
        variantId,
        personalizationText: personalizationText ?? null,
        giftWrap: giftWrap ?? false,
      },
    })

    if (existing) {
      const newQty = Math.min(existing.quantity + qty, variant.stock)
      await db.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQty },
      })
    } else {
      await db.cartItem.create({
        data: {
          ...where,
          productId,
          variantId,
          quantity: qty,
          personalizationText: personalizationText ?? null,
          giftWrap: giftWrap ?? false,
        },
      })
    }

    const items = await db.cartItem.findMany({ where, include: CART_INCLUDE, orderBy: { createdAt: 'asc' } })
    const subtotal = items.reduce((sum, item) => {
      const price = item.variant.salePrice && (!item.variant.saleStart || new Date() >= item.variant.saleStart) && (!item.variant.saleEnd || new Date() <= item.variant.saleEnd)
        ? item.variant.salePrice
        : item.variant.price
      return sum + price * item.quantity
    }, 0)

    return NextResponse.json({
      success: true,
      data: { items, subtotal, count: items.length },
    })
  } catch (error) {
    console.error('Cart POST error:', error)
    return NextResponse.json({ success: false, error: 'Failed to add item' }, { status: 500 })
  }
}
