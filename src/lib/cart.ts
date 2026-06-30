import { db } from '@/lib/db'
import { getEffectivePrice } from '@/lib/utils'
import { COD_FEE_DEFAULT } from '@/constants'
import type { CartItemWithProduct, CouponValidation } from '@/types'

export function calculateCartTotal(
  items: CartItemWithProduct[],
  coupon?: CouponValidation | null,
  shippingRate?: number,
  codFee?: number,
  giftCardDiscount?: number
): {
  subtotal: number
  discountAmount: number
  shippingAmount: number
  codFee: number
  giftCardDiscount: number
  total: number
} {
  const subtotal = items.reduce((sum, item) => {
    const price = getEffectivePrice(item.variant)
    return sum + price * item.quantity
  }, 0)

  let discountAmount = 0
  let shippingAmount = shippingRate ?? 0

  if (coupon?.valid && coupon.type && coupon.value) {
    if (coupon.type === 'PERCENTAGE') {
      discountAmount = subtotal * (coupon.value / 100)
    } else if (coupon.type === 'FIXED') {
      discountAmount = Math.min(coupon.value, subtotal)
    } else if (coupon.type === 'FREE_SHIPPING') {
      shippingAmount = 0
      discountAmount = shippingRate ?? 0
    }
  }

  const codFeeAmount = codFee ?? COD_FEE_DEFAULT
  const giftCardDeduction = giftCardDiscount ?? 0

  const total = Math.max(0, subtotal - discountAmount + shippingAmount + codFeeAmount - giftCardDeduction)

  return {
    subtotal,
    discountAmount,
    shippingAmount,
    codFee: codFeeAmount,
    giftCardDiscount: giftCardDeduction,
    total,
  }
}

export async function mergeGuestCart(userId: string, sessionId: string): Promise<void> {
  const guestItems = await db.cartItem.findMany({ where: { sessionId } })

  for (const guestItem of guestItems) {
    const existingUserItem = await db.cartItem.findFirst({
      where: {
        userId,
        productId: guestItem.productId,
        variantId: guestItem.variantId,
        personalizationText: guestItem.personalizationText,
        giftWrap: guestItem.giftWrap,
      },
    })

    if (existingUserItem) {
      await db.$transaction([
        db.cartItem.update({
          where: { id: existingUserItem.id },
          data: { quantity: existingUserItem.quantity + guestItem.quantity },
        }),
        db.cartItem.delete({ where: { id: guestItem.id } }),
      ])
    } else {
      await db.cartItem.update({
        where: { id: guestItem.id },
        data: { userId, sessionId: null },
      })
    }
  }

  // Safety cleanup: remove any remaining rows with this sessionId
  await db.cartItem.deleteMany({ where: { sessionId } })
}
