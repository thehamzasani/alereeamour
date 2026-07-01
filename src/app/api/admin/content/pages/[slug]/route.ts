import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const updatePageSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string } }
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
    const parsed = updatePageSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const existing = await db.staticPage.findUnique({ where: { slug: params.slug } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Page not found' }, { status: 404 })
    }

    const { title, content } = parsed.data
    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (content !== undefined) updateData.content = content

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 })
    }

    await db.staticPage.update({
      where: { slug: params.slug },
      data: updateData,
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'PAGE_UPDATED',
        targetType: 'StaticPage',
        targetId: existing.id,
        note: `Updated page "${params.slug}"`,
      },
    })

    return NextResponse.json({ success: true, data: { slug: params.slug } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update page' }, { status: 500 })
  }
}
