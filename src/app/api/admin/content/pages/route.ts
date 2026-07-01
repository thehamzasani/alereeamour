import { NextResponse } from 'next/server'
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

    const pages = await db.staticPage.findMany({
      orderBy: { updatedAt: 'desc' },
      select: { id: true, slug: true, title: true, content: true, updatedAt: true },
    })

    return NextResponse.json({ success: true, data: pages })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch pages' }, { status: 500 })
  }
}
