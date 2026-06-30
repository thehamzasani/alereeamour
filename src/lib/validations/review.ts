import { z } from 'zod'
import { MAX_REVIEW_LENGTH } from '@/constants'

export const reviewCreateSchema = z.object({
  rating: z.number().int().min(1, 'Rating is required').max(5, 'Rating must be between 1 and 5'),
  comment: z
    .string()
    .min(10, 'Review must be at least 10 characters')
    .max(MAX_REVIEW_LENGTH, `Review must be at most ${MAX_REVIEW_LENGTH} characters`),
  photos: z.array(z.string()).max(3, 'Maximum 3 photos allowed').optional(),
})
