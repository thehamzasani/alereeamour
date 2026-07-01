import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest) {
  try {
    const token = await getToken({ req })
    if (!token || token.adminRole !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 })
    }

    const admins = await db.admin.findMany({
      select: { id: true, name: true, email: true, role: true, isActive: true },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({ success: true, data: admins }, { status: 200 })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch admins' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = await getToken({ req })
    if (!token || token.adminRole !== 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 })
    }

    const { name, email, password, role } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: 'Name, email, and password are required' }, { status: 400 })
    }

    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
      return NextResponse.json({ success: false, error: 'Invalid role' }, { status: 400 })
    }

    const existing = await db.admin.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ success: false, error: 'Email already in use' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const admin = await db.admin.create({
      data: { name, email, password: hashedPassword, role },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    })

    await db.auditLog.create({
      data: {
        adminId: token.sub!,
        action: 'ADMIN_CREATED',
        targetType: 'Admin',
        targetId: admin.id,
        note: `Created admin "${name}" with role ${role}`,
      },
    })

    return NextResponse.json({ success: true, data: admin }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to create admin' }, { status: 500 })
  }
}
