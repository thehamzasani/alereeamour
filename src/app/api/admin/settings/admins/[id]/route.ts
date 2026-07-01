import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { db } from '@/lib/db'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = await getToken({ req })
    if (!token || token.adminRole !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 })
    }

    const adminId = params.id
    const body = await req.json()

    if (adminId === token.sub && body.role) {
      return NextResponse.json({ success: false, error: 'Cannot change your own role' }, { status: 400 })
    }

    const existing = await db.admin.findUnique({ where: { id: adminId } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Admin not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}

    if (body.role !== undefined) {
      if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(body.role)) {
        return NextResponse.json({ success: false, error: 'Invalid role' }, { status: 400 })
      }
      updateData.role = body.role
    }

    if (body.isActive !== undefined) {
      updateData.isActive = body.isActive
    }

    const updated = await db.admin.update({
      where: { id: adminId },
      data: updateData,
      select: { id: true, name: true, email: true, role: true, isActive: true },
    })

    const changes = Object.entries(body)
      .filter(([k]) => k === 'role' || k === 'isActive')
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')

    await db.auditLog.create({
      data: {
        adminId: token.sub!,
        action: 'ADMIN_UPDATED',
        targetType: 'Admin',
        targetId: adminId,
        note: `Updated admin "${existing.name}": ${changes}`,
      },
    })

    return NextResponse.json({ success: true, data: updated }, { status: 200 })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update admin' }, { status: 500 })
  }
}
