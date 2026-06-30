import { NextResponse } from 'next/server'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { resetPasswordSchema } from '@/lib/validations/user'
import { BCRYPT_ROUNDS } from '@/constants'
import { authLimiter, rateLimitResponse, getIP } from '@/lib/rateLimit'
import type { ApiResponse } from '@/types'

export async function POST(request: Request) {
  const ip = getIP(request)
  const limited = await authLimiter.limit(ip)
  if (!limited.success) return rateLimitResponse()

  try {
    const body = await request.json()
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { token, email, password: newPassword } = parsed.data

    const hashedIncomingToken = crypto.createHash('sha256').update(token).digest('hex')

    const storedToken = await db.verificationToken.findFirst({
      where: {
        identifier: email,
        token: hashedIncomingToken,
        expires: { gt: new Date() },
      },
    })

    if (!storedToken) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'Invalid or expired link' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)

    await db.$transaction([
      db.user.update({
        where: { email },
        data: { password: hashedPassword },
      }),
      db.verificationToken.deleteMany({
        where: { identifier: email },
      }),
    ])

    return NextResponse.json<ApiResponse<never>>(
      { success: true },
      { status: 200 }
    )
  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
