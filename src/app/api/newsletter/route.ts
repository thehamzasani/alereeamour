import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'

const subscribeSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = subscribeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0]?.message ?? 'Invalid email' },
        { status: 400 }
      )
    }

    const { email } = parsed.data

    const existing = await db.newsletterSubscriber.findUnique({ where: { email } })
    if (!existing) {
      await db.newsletterSubscriber.create({ data: { email } })
    }

    return NextResponse.json({ success: true, message: "You're subscribed!" })
  } catch {
    return NextResponse.json({ success: false, error: 'Something went wrong' }, { status: 500 })
  }
}
