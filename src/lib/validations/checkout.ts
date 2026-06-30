import { z } from 'zod'
import { PAKISTAN_CITIES } from '@/constants'

export const checkoutSchema = z
  .object({
    addressId: z.string().cuid().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    province: z.string().optional(),
    saveAddress: z.boolean().optional(),
    paymentMethod: z.enum(['PAYFAST', 'COD'], {
      errorMap: () => ({ message: 'Please select a payment method' }),
    }),
    couponCode: z.string().optional(),
    giftCardCode: z.string().optional(),
    items: z
      .array(
        z.object({
          cartItemId: z.string().cuid(),
          giftMessage: z.string().max(150).optional(),
        })
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.addressId) {
      if (!data.firstName) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['firstName'], message: 'First name is required' })
      if (!data.lastName) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['lastName'], message: 'Last name is required' })
      if (!data.phone) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['phone'], message: 'Phone is required' })
      if (!data.line1) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['line1'], message: 'Address is required' })
      if (!data.city) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['city'], message: 'City is required' })
      if (!data.province) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['province'], message: 'Province is required' })
      if (data.city && !PAKISTAN_CITIES.includes(data.city)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['city'], message: 'Please select a valid city' })
      }
    }
  })

export type CheckoutInput = z.infer<typeof checkoutSchema>
