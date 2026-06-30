import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { checkoutSchema } from '@/lib/validations/checkout'

import { getEffectivePrice } from '@/lib/utils'
import { checkoutLimiter, getIP, rateLimitResponse } from '@/lib/rateLimit'
import { sendOrderConfirmedEmail } from '@/lib/emails'
import { CITY_TO_ZONE, COD_FEE_DEFAULT } from '@/constants'

function getSessionId(request: NextRequest): string | null {
  const cookie = request.cookies.get('sessionId')
  return cookie?.value ?? null
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    const sessionId = getSessionId(request)
    const identifier = session?.user?.id ?? getIP(request)

    const { success } = await checkoutLimiter.limit(identifier)
    if (!success) return rateLimitResponse()

    const body = await request.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { paymentMethod, couponCode, giftCardCode, items: itemsWithGiftMessages, saveAddress } = parsed.data

    // Resolve user / guest
    const userId = session?.user?.id ?? null
    const guestEmail = body.guestEmail as string | undefined
    const guestName = body.guestName as string | undefined

    // Fetch cart
    const cartWhere = userId ? { userId } : sessionId ? { sessionId } : null
    if (!cartWhere) {
      return NextResponse.json({ success: false, error: 'No cart found' }, { status: 400 })
    }

    const cartItems = await db.cartItem.findMany({
      where: cartWhere,
      include: {
        product: { select: { id: true, name: true, slug: true } },
        variant: { select: { id: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
      },
    })

    if (cartItems.length === 0) {
      return NextResponse.json({ success: false, error: 'Cart is empty' }, { status: 400 })
    }

    // Resolve address & shipping zone
    const addressId = parsed.data.addressId ?? null
    let shippingAddressJson: Record<string, string> = {}
    let addressCity: string = ''

    if (addressId) {
      const savedAddress = await db.address.findUnique({ where: { id: addressId } })
      if (!savedAddress || (userId && savedAddress.userId !== userId)) {
        return NextResponse.json({ success: false, error: 'Address not found' }, { status: 400 })
      }
      addressCity = savedAddress.city
      shippingAddressJson = {
        firstName: savedAddress.firstName,
        lastName: savedAddress.lastName,
        phone: savedAddress.phone,
        line1: savedAddress.line1,
        line2: savedAddress.line2 ?? '',
        city: savedAddress.city,
        province: savedAddress.province,
      }
    } else {
      addressCity = parsed.data.city ?? ''
      shippingAddressJson = {
        firstName: parsed.data.firstName ?? '',
        lastName: parsed.data.lastName ?? '',
        phone: parsed.data.phone ?? '',
        line1: parsed.data.line1 ?? '',
        line2: parsed.data.line2 ?? '',
        city: parsed.data.city ?? '',
        province: parsed.data.province ?? '',
      }
    }

    const shippingZone = CITY_TO_ZONE[addressCity] ?? 'OTHER'
    const shippingRateRow = await db.shippingRate.findUnique({ where: { zone: shippingZone } })
    const shippingAmount = shippingRateRow?.rate ?? 0
    const codFeeAmount = paymentMethod === 'COD' ? (shippingRateRow?.codFee ?? COD_FEE_DEFAULT) : 0

    // Validate coupon
    let discountAmount = 0
    let resolvedCouponCode: string | null = null
    if (couponCode) {
      const coupon = await db.coupon.findUnique({ where: { code: couponCode.toUpperCase() } })
      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ success: false, error: 'Invalid or expired coupon' }, { status: 400 })
      }
      if (coupon.expiresAt && new Date() > coupon.expiresAt) {
        return NextResponse.json({ success: false, error: 'This coupon has expired' }, { status: 400 })
      }
      if (coupon.totalLimit && coupon.usageCount >= coupon.totalLimit) {
        return NextResponse.json({ success: false, error: 'This coupon has reached its usage limit' }, { status: 400 })
      }
      if (userId && coupon.perUserLimit) {
        const userUsage = await db.couponUsage.count({
          where: { couponId: coupon.id, userId },
        })
        if (userUsage >= coupon.perUserLimit) {
          return NextResponse.json({ success: false, error: "You've already used this coupon" }, { status: 400 })
        }
      }
      resolvedCouponCode = coupon.code
      const subtotal = cartItems.reduce((sum, item) => sum + getEffectivePrice(item.variant) * item.quantity, 0)
      if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        return NextResponse.json({ success: false, error: `Minimum order amount is PKR ${coupon.minOrderAmount}` }, { status: 400 })
      }

      if (coupon.type === 'PERCENTAGE') {
        discountAmount = subtotal * (coupon.value / 100)
      } else if (coupon.type === 'FIXED') {
        discountAmount = Math.min(coupon.value, subtotal)
      } else if (coupon.type === 'FREE_SHIPPING') {
        discountAmount = shippingAmount
      }
    }

    // Validate gift card
    let giftCardDiscount = 0
    let resolvedGiftCardCode: string | null = null
    let giftCardId: string | null = null
    if (giftCardCode) {
      const giftCard = await db.giftCard.findUnique({ where: { code: giftCardCode.toUpperCase() } })
      if (!giftCard || !giftCard.isActive || giftCard.currentBalance <= 0) {
        return NextResponse.json({ success: false, error: 'Invalid or empty gift card' }, { status: 400 })
      }
      const runningTotal = cartItems.reduce((sum, item) => sum + getEffectivePrice(item.variant) * item.quantity, 0) - discountAmount + shippingAmount + codFeeAmount
      giftCardDiscount = Math.min(giftCard.currentBalance, Math.max(0, runningTotal))
      resolvedGiftCardCode = giftCard.code
      giftCardId = giftCard.id
    }

    // Check variant stock
    const outOfStockItems: { variantId: string; variantLabel: string; available: number }[] = []
    for (const item of cartItems) {
      if (item.quantity > item.variant.stock) {
        outOfStockItems.push({
          variantId: item.variant.id,
          variantLabel: `SKU: ${item.variant.id}`,
          available: item.variant.stock,
        })
      }
    }
    if (outOfStockItems.length > 0) {
      return NextResponse.json({ success: false, error: 'Some items are out of stock', outOfStockItems }, { status: 400 })
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => sum + getEffectivePrice(item.variant) * item.quantity, 0)
    const total = Math.max(0, subtotal - discountAmount + shippingAmount + codFeeAmount - giftCardDiscount)

    // Build gift message map: cartItemId → giftMessage
    const giftMessageMap = new Map<string, string | undefined>()
    if (itemsWithGiftMessages) {
      for (const item of itemsWithGiftMessages) {
        giftMessageMap.set(item.cartItemId, item.giftMessage)
      }
    }

    // Determine user info for email
    const userEmail = session?.user?.email ?? guestEmail ?? ''
    const userName = session?.user?.name ?? guestName ?? 'Customer'

    // Single $transaction for order creation
    const result = await db.$transaction(async (tx) => {
      // Generate order number
      const currentYear = new Date().getFullYear()
      const seq = await tx.orderSequence.upsert({
        where: { id: 'singleton' },
        create: { id: 'singleton', year: currentYear, counter: 1 },
        update: {},
      })

      let newCounter: number
      if (seq.year !== currentYear) {
        newCounter = 1
        await tx.orderSequence.update({
          where: { id: 'singleton' },
          data: { year: currentYear, counter: 1 },
        })
      } else {
        newCounter = seq.counter + 1
        await tx.orderSequence.update({
          where: { id: 'singleton' },
          data: { counter: newCounter },
        })
      }

      const orderNumber = `AA-${currentYear}${String(newCounter).padStart(5, '0')}`

      // Save address for logged-in user if requested
      let savedAddressId = addressId
      if (!savedAddressId && userId && saveAddress) {
        const addr = await tx.address.create({
          data: {
            userId,
            firstName: shippingAddressJson.firstName,
            lastName: shippingAddressJson.lastName,
            phone: shippingAddressJson.phone,
            line1: shippingAddressJson.line1,
            line2: shippingAddressJson.line2 || null,
            city: shippingAddressJson.city,
            province: shippingAddressJson.province,
          },
        })
        savedAddressId = addr.id
      }

      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          guestEmail: userId ? null : (guestEmail ?? null),
          guestName: userId ? null : (guestName ?? null),
          addressId: savedAddressId,
          shippingAddress: shippingAddressJson,
          paymentMethod,
          paymentStatus: 'PENDING',
          status: paymentMethod === 'PAYFAST' ? 'PENDING_PAYMENT' : 'COD_PENDING',
          subtotal,
          discountAmount,
          shippingAmount,
          codFee: codFeeAmount,
          total,
          couponCode: resolvedCouponCode,
          giftCardCode: resolvedGiftCardCode,
          giftCardDiscount,
          shippingZone,
        },
      })

      // Create order items
      const orderItemsData = cartItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        priceAtTime: getEffectivePrice(item.variant),
        personalizationText: item.personalizationText ?? null,
        giftWrap: item.giftWrap,
        giftMessage: giftMessageMap.get(item.id) ?? null,
      }))

      for (const oi of orderItemsData) {
        await tx.orderItem.create({ data: oi })
      }

      // Decrement variant stocks
      for (const item of cartItems) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      // Increment product sales counts
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { salesCount: { increment: item.quantity } },
        })
      }

      // Coupon usage
      if (resolvedCouponCode && couponCode) {
        const coupon = await tx.coupon.findUnique({ where: { code: couponCode.toUpperCase() } })
        if (coupon) {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usageCount: { increment: 1 } },
          })
          if (userId) {
            await tx.couponUsage.create({
              data: { couponId: coupon.id, userId, orderId: order.id },
            })
          }
        }
      }

      // Gift card deduction
      if (giftCardId && giftCardDiscount > 0) {
        await tx.giftCard.update({
          where: { id: giftCardId },
          data: { currentBalance: { decrement: giftCardDiscount } },
        })
        await tx.giftCardTransaction.create({
          data: { giftCardId, orderId: order.id, amount: giftCardDiscount },
        })
      }

      // Delete cart items
      await tx.cartItem.deleteMany({ where: cartWhere })

      return { order }
    })

    // Send confirmation email for COD (PayFast sends on ITN callback)
    if (paymentMethod === 'COD') {
      try {
        const items = cartItems.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          price: getEffectivePrice(item.variant),
        }))
        await sendOrderConfirmedEmail(
          {
            id: result.order.id,
            orderNumber: result.order.orderNumber,
            subtotal,
            shippingAmount,
            codFee: codFeeAmount,
            total,
          },
          { name: userName, email: userEmail },
          items
        )
      } catch {
        console.error('Failed to send order confirmation email')
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        orderId: result.order.id,
        orderNumber: result.order.orderNumber,
        paymentMethod,
        status: result.order.status,
      },
    })
  } catch (error) {
    console.error('Checkout POST error:', error)
    return NextResponse.json({ success: false, error: 'Checkout failed. Please try again.' }, { status: 500 })
  }
}
