import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(session.user.adminRole)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    let settings = await db.storeSettings.findUnique({ where: { id: 'singleton' } })
    if (!settings) {
      settings = await db.storeSettings.create({ data: { id: 'singleton' } })
    }

    return NextResponse.json({ success: true, data: settings })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (session.user.adminRole !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()

    const allowedFields = [
      'storeName', 'logoUrl', 'faviconUrl', 'contactEmail', 'contactPhone',
      'address', 'announcementText', 'announcementEnabled', 'freeShippingAbove',
      'codEnabled', 'giftCardsEnabled', 'autoApproveReviews',
      'maintenanceMode', 'maintenanceMessage',
      'instagramUrl', 'facebookUrl', 'whatsappNumber', 'tiktokUrl',
      'metaTitle', 'metaDescription',
    ]

    const updateData: Record<string, unknown> = {}
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: 'No valid fields to update' }, { status: 400 })
    }

    const settings = await db.storeSettings.upsert({
      where: { id: 'singleton' },
      create: { id: 'singleton', ...updateData },
      update: updateData,
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'SETTINGS_UPDATED',
        targetType: 'Settings',
        targetId: 'singleton',
        note: `Updated ${Object.keys(updateData).length} setting(s)`,
      },
    })

    return NextResponse.json({ success: true, data: settings })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 })
  }
}
