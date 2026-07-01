import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const updateCouponSchema = z.object({
  code: z.string().min(3).max(20).transform((val) => val.toUpperCase()).optional(),
  type: z.enum(['PERCENTAGE', 'FIXED', 'FREE_SHIPPING']).optional(),
  value: z.number().min(0).optional(),
  minOrderAmount: z.number().min(0).nullable().optional(),
  perUserLimit: z.number().int().min(1).nullable().optional(),
  totalLimit: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  scope: z.string().nullable().optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const parsed = updateCouponSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const existing = await db.coupon.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 })
    }

    const data = parsed.data
    const updateData: Record<string, unknown> = {}

    if (data.code !== undefined) {
      const codeExists = await db.coupon.findUnique({ where: { code: data.code } })
      if (codeExists && codeExists.id !== params.id) {
        return NextResponse.json({ success: false, error: 'A coupon with this code already exists' }, { status: 409 })
      }
      updateData.code = data.code
    }
    if (data.type !== undefined) updateData.type = data.type
    if (data.value !== undefined) updateData.value = data.value
    if (data.minOrderAmount !== undefined) updateData.minOrderAmount = data.minOrderAmount
    if (data.perUserLimit !== undefined) updateData.perUserLimit = data.perUserLimit
    if (data.totalLimit !== undefined) updateData.totalLimit = data.totalLimit
    if (data.expiresAt !== undefined) updateData.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null
    if (data.isActive !== undefined) updateData.isActive = data.isActive
    if (data.scope !== undefined) updateData.scope = data.scope

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 })
    }

    await db.coupon.update({
      where: { id: params.id },
      data: updateData,
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'COUPON_UPDATED',
        targetType: 'Coupon',
        targetId: params.id,
        note: `Updated coupon "${existing.code}"`,
      },
    })

    return NextResponse.json({ success: true, data: { id: params.id } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update coupon' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const existing = await db.coupon.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 })
    }

    if (!existing.isActive) {
      return NextResponse.json({ success: false, error: 'Coupon is already deactivated' }, { status: 400 })
    }

    await db.coupon.update({
      where: { id: params.id },
      data: { isActive: false },
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'COUPON_DEACTIVATED',
        targetType: 'Coupon',
        targetId: params.id,
        note: `Deactivated coupon "${existing.code}"`,
      },
    })

    return NextResponse.json({ success: true, data: { id: params.id } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to deactivate coupon' }, { status: 500 })
  }
}
