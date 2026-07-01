import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const rateSchema = z.object({
  zone: z.enum(['LAHORE', 'OTHER_PUNJAB', 'KARACHI', 'OTHER_SINDH', 'KPK', 'BALOCHISTAN', 'AJK', 'OTHER']),
  rate: z.number().min(0),
  codFee: z.number().min(0),
  estimatedDays: z.string(),
})

const updateShippingSchema = z.object({
  rates: z.array(rateSchema).optional(),
  freeShippingAbove: z.number().min(0).optional(),
})

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(session.user.adminRole)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const [rates, settings] = await Promise.all([
      db.shippingRate.findMany({ orderBy: { zone: 'asc' } }),
      db.storeSettings.findUnique({ where: { id: 'singleton' } }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        rates,
        freeShippingAbove: settings?.freeShippingAbove ?? 2000,
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch shipping rates' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = updateShippingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const { rates, freeShippingAbove } = parsed.data

    await db.$transaction(async (tx) => {
      if (rates) {
        for (const rate of rates) {
          await tx.shippingRate.upsert({
            where: { zone: rate.zone },
            create: {
              zone: rate.zone,
              rate: rate.rate,
              codFee: rate.codFee,
              estimatedDays: rate.estimatedDays,
            },
            update: {
              rate: rate.rate,
              codFee: rate.codFee,
              estimatedDays: rate.estimatedDays,
            },
          })
        }
      }

      if (freeShippingAbove !== undefined) {
        await tx.storeSettings.upsert({
          where: { id: 'singleton' },
          create: { id: 'singleton', freeShippingAbove },
          update: { freeShippingAbove },
        })
      }
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'SHIPPING_UPDATED',
        targetType: 'Shipping',
        targetId: 'singleton',
        note: rates
          ? `Updated ${rates.length} shipping rate(s)` + (freeShippingAbove !== undefined ? `, free shipping above ${freeShippingAbove}` : '')
          : `Updated free shipping threshold to ${freeShippingAbove}`,
      },
    })

    return NextResponse.json({ success: true, data: { updated: true } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update shipping rates' }, { status: 500 })
  }
}
