import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_request: NextRequest, { params }: { params: { code: string } }) {
  try {
    const code = params.code.toUpperCase()

    const giftCard = await db.giftCard.findUnique({ where: { code } })

    if (!giftCard || !giftCard.isActive) {
      return NextResponse.json({ success: true, data: { valid: false, message: 'Invalid or inactive gift card' } })
    }

    if (giftCard.expiresAt && new Date() > giftCard.expiresAt) {
      return NextResponse.json({ success: true, data: { valid: false, message: 'Gift card has expired' } })
    }

    if (giftCard.currentBalance <= 0) {
      return NextResponse.json({ success: true, data: { valid: false, message: 'Gift card balance is depleted' } })
    }

    return NextResponse.json({
      success: true,
      data: { valid: true, balance: giftCard.currentBalance, code: giftCard.code },
    })
  } catch (error) {
    console.error('Gift card GET error:', error)
    return NextResponse.json({ success: false, error: 'Failed to validate gift card' }, { status: 500 })
  }
}
