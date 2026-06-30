import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { db } from '@/lib/db'
import { forgotPasswordSchema } from '@/lib/validations/user'
import { authLimiter, rateLimitResponse, getIP } from '@/lib/rateLimit'
import type { ApiResponse } from '@/types'

export async function POST(request: Request) {
  const ip = getIP(request)
  const limited = await authLimiter.limit(ip)
  if (!limited.success) return rateLimitResponse()

  try {
    const body = await request.json()
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email } = parsed.data

    // Always return the same message regardless of whether the email exists
    const genericMessage = 'If an account exists for that email, a reset link is on its way'

    const user = await db.user.findUnique({ where: { email } })
    if (!user || !user.password) {
      return NextResponse.json<ApiResponse<never>>(
        { success: true, error: genericMessage },
        { status: 200 }
      )
    }

    const rawToken = crypto.randomBytes(32).toString('hex')
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex')

    await db.verificationToken.create({
      data: {
        identifier: email,
        token: hashedToken,
        expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    })

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(email)}`

    try {
      const { sendPasswordResetEmail } = await import('@/lib/emails')
      await sendPasswordResetEmail({ name: user.name, email: user.email }, resetUrl)
    } catch {
      // Email failure should not leak user existence
    }

    return NextResponse.json<ApiResponse<never>>(
      { success: true, error: genericMessage },
      { status: 200 }
    )
  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
