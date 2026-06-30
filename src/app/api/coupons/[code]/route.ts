import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import type { CouponValidation } from '@/types'

export async function GET(_request: NextRequest, { params }: { params: { code: string } }) {
  try {
    const code = params.code.toUpperCase()
    const { searchParams } = new URL(_request.url)
    const subtotal = parseFloat(searchParams.get('subtotal') ?? '0')

    const coupon = await db.coupon.findUnique({ where: { code } })

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({
        success: true,
        data: { valid: false, message: 'Invalid or expired coupon code' } as CouponValidation,
      })
    }

    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return NextResponse.json({
        success: true,
        data: { valid: false, message: 'This coupon has expired' } as CouponValidation,
      })
    }

    if (coupon.totalLimit && coupon.usageCount >= coupon.totalLimit) {
      return NextResponse.json({
        success: true,
        data: { valid: false, message: 'This coupon has reached its usage limit' } as CouponValidation,
      })
    }

    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
      return NextResponse.json({
        success: true,
        data: { valid: false, message: `Minimum order amount is PKR ${coupon.minOrderAmount.toLocaleString('en-PK')}` } as CouponValidation,
      })
    }

    // Check per-user limit
    const session = await auth()
    if (session?.user?.id && coupon.perUserLimit) {
      const usageCount = await db.couponUsage.count({
        where: { couponId: coupon.id, userId: session.user.id },
      })
      if (usageCount >= coupon.perUserLimit) {
        return NextResponse.json({
          success: true,
          data: { valid: false, message: "You've already used this coupon" } as CouponValidation,
        })
      }
    }

    // Calculate discount
    let discountAmount = 0
    if (coupon.type === 'PERCENTAGE') {
      discountAmount = subtotal * (coupon.value / 100)
    } else if (coupon.type === 'FIXED') {
      discountAmount = Math.min(coupon.value, subtotal)
    } else if (coupon.type === 'FREE_SHIPPING') {
      discountAmount = 0 // Handled at checkout
    }

    return NextResponse.json({
      success: true,
      data: {
        valid: true,
        type: coupon.type,
        value: coupon.value,
        discountAmount,
      } as CouponValidation,
    })
  } catch (error) {
    console.error('Coupon validation error:', error)
    return NextResponse.json({ success: false, error: 'Failed to validate coupon' }, { status: 500 })
  }
}
