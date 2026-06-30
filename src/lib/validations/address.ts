import { z } from 'zod'
import { PAKISTAN_CITIES } from '@/constants'

export const addressSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().min(1, 'Phone number is required'),
  line1: z.string().min(1, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().refine((val) => PAKISTAN_CITIES.includes(val), {
    message: 'Please select a valid city',
  }),
  province: z.string().min(1, 'Province is required'),
})
