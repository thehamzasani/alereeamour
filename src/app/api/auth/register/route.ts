import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { registerSchema } from '@/lib/validations/user'
import { BCRYPT_ROUNDS } from '@/constants'
import { authLimiter, rateLimitResponse, getIP } from '@/lib/rateLimit'
import type { ApiResponse } from '@/types'

export async function POST(request: Request) {
  const ip = getIP(request)
  const limited = await authLimiter.limit(ip)
  if (!limited.success) return rateLimitResponse()

  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { name, email, password } = parsed.data

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS)

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    })

    // Send welcome email (non-blocking)
    try {
      const { sendWelcomeEmail } = await import('@/lib/emails')
      await sendWelcomeEmail({ name: user.name, email: user.email })
    } catch {
      // Email failure should not block registration
    }

    return NextResponse.json<ApiResponse<{ userId: string }>>(
      { success: true, data: { userId: user.id } },
      { status: 201 }
    )
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
