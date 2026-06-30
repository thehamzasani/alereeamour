import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId, variantId, email } = body

    if (!productId || !email) {
      return NextResponse.json({ success: false, error: 'productId and email are required' }, { status: 400 })
    }

    // Check if already registered for this product+variant+email combo (not yet notified)
    const existing = await db.backInStockNotification.findFirst({
      where: {
        productId,
        variantId: variantId ?? null,
        email,
        notified: false,
      },
    })

    if (existing) {
      return NextResponse.json({ success: true, data: { registered: true, alreadyExists: true } })
    }

    await db.backInStockNotification.create({
      data: {
        productId,
        variantId: variantId ?? null,
        email,
      },
    })

    return NextResponse.json({ success: true, data: { registered: true } }, { status: 201 })
  } catch (error) {
    console.error('Back-in-stock notification error:', error)
    return NextResponse.json({ success: false, error: 'Failed to register notification' }, { status: 500 })
  }
}
