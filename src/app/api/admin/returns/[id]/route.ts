import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const actionSchema = z.object({
  action: z.enum(['approve', 'reject', 'requestInfo', 'complete']),
  note: z.string().optional(),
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
    const parsed = actionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const { action, note } = parsed.data

    const returnRequest = await db.returnRequest.findUnique({
      where: { id: params.id },
      include: {
        orderItem: { select: { id: true, variantId: true, quantity: true } },
      },
    })

    if (!returnRequest) {
      return NextResponse.json({ success: false, error: 'Return request not found' }, { status: 404 })
    }

    const newStatus: import('@prisma/client').ReturnStatus | undefined = (
      { approve: 'APPROVED' as const, reject: 'REJECTED' as const, requestInfo: 'REQUESTED' as const, complete: 'COMPLETED' as const }
    )[action]
    if (!newStatus) {
      return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
    }

    // Validate status transitions
    if (returnRequest.status === 'COMPLETED') {
      return NextResponse.json({ success: false, error: 'Cannot modify a completed return' }, { status: 400 })
    }
    if (action === 'complete' && returnRequest.status !== 'APPROVED') {
      return NextResponse.json({ success: false, error: 'Can only complete approved return requests' }, { status: 400 })
    }
    if (action === 'approve' && returnRequest.status !== 'REQUESTED') {
      return NextResponse.json({ success: false, error: 'Can only approve pending return requests' }, { status: 400 })
    }

    if (action === 'complete') {
      // Restore variant stock in transaction
      await db.$transaction([
        db.returnRequest.update({
          where: { id: params.id },
          data: {
            status: 'COMPLETED',
            adminNote: note ?? null,
          },
        }),
        db.productVariant.update({
          where: { id: returnRequest.orderItem.variantId },
          data: { stock: { increment: returnRequest.orderItem.quantity } },
        }),
      ])
    } else {
      await db.returnRequest.update({
        where: { id: params.id },
        data: {
          status: newStatus,
          adminNote: note ?? null,
        },
      })
    }

    const auditAction = `RETURN_${action.toUpperCase()}`
    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: auditAction,
        targetType: 'ReturnRequest',
        targetId: params.id,
        note: note ?? `Return request ${action}d`,
      },
    })

    return NextResponse.json({ success: true, data: { id: params.id } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update return request' }, { status: 500 })
  }
}
