import { z } from 'zod'

export const productQuerySchema = z.object({
  category: z.string().optional(),
  occasion: z.string().optional(),
  q: z.string().optional(),
  priceMin: z.coerce.number().min(0).optional(),
  priceMax: z.coerce.number().min(0).optional(),
  inStock: z.coerce.boolean().optional(),
  personalization: z.coerce.boolean().optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'best-selling']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})
