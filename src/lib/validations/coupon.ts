import { z } from 'zod'

export const couponCreateSchema = z.object({
  code: z
    .string()
    .min(3, 'Code must be at least 3 characters')
    .max(20, 'Code must be at most 20 characters')
    .transform((val) => val.toUpperCase()),
  type: z.enum(['PERCENTAGE', 'FIXED', 'FREE_SHIPPING']),
  value: z.number().min(0, 'Value must be a positive number'),
  minOrderAmount: z.number().min(0).optional().nullable(),
  perUserLimit: z.number().int().min(1).optional().nullable(),
  totalLimit: z.number().int().min(1).optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true),
  scope: z.string().optional().nullable(),
})
