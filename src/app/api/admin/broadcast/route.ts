import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { broadcastLimiter, rateLimitResponse, getIP } from '@/lib/rateLimit'
import { sendEmail } from '@/lib/mailer'
import { z } from 'zod'

const broadcastSchema = z.object({
  subject: z.string().min(1).max(200),
  body: z.string().min(1),
  audience: z.enum(['ALL', 'VIP', 'NEW', 'CITY']),
  city: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const ip = getIP(request)
    const { success } = await broadcastLimiter.limit(ip)
    if (!success) return rateLimitResponse()

    const body = await request.json()
    const parsed = broadcastSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const { subject, body: emailBody, audience, city } = parsed.data

    // Build user query based on audience
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const userWhere: Record<string, unknown> = { isActive: true }

    if (audience === 'VIP') {
      // Customers with total spent > 10000
      const vipUserIds = await db.order.groupBy({
        by: ['userId'],
        where: {
          userId: { not: null },
          status: { in: ['PAID', 'DELIVERED', 'REFUNDED'] },
        },
        _sum: { total: true },
        having: { total: { _sum: { gt: 10000 } } },
      })
      userWhere.id = { in: vipUserIds.map((u) => u.userId!).filter(Boolean) }
    } else if (audience === 'NEW') {
      userWhere.createdAt = { gte: sevenDaysAgo }
    } else if (audience === 'CITY') {
      if (!city) {
        return NextResponse.json({ success: false, error: 'City is required for CITY audience' }, { status: 400 })
      }
      const addressUserIds = await db.address.findMany({
        where: { city },
        select: { userId: true },
        distinct: ['userId'],
      })
      userWhere.id = { in: addressUserIds.map((a) => a.userId) }
    }

    const users = await db.user.findMany({
      where: userWhere,
      select: { email: true },
    })

    const emails = Array.from(new Set(users.map((u) => u.email)))
    if (emails.length === 0) {
      return NextResponse.json({ success: true, data: { sentCount: 0 } })
    }

    const html = emailBody
      .replace(/\n/g, '<br/>')
      .split('\n').map((line) => line.trim()).join('<br/>')

    // Send in batches of 50 with 100ms delay
    const BATCH_SIZE = 50
    const DELAY_MS = 100

    for (let i = 0; i < emails.length; i += BATCH_SIZE) {
      const batch = emails.slice(i, i + BATCH_SIZE)
      await Promise.all(
        batch.map((email) => sendEmail({ to: email, subject, html }))
      )
      if (i + BATCH_SIZE < emails.length) {
        await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
      }
    }

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'BROADCAST_SENT',
        targetType: 'Broadcast',
        targetId: 'singleton',
        note: `Sent to ${emails.length} recipients (audience: ${audience})`,
      },
    })

    return NextResponse.json({ success: true, data: { sentCount: emails.length } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to send broadcast' }, { status: 500 })
  }
}
