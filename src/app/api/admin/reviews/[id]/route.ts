import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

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
    const { action, replyText } = body

    const review = await db.review.findUnique({
      where: { id: params.id },
      include: { product: { select: { id: true } } },
    })

    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 })
    }

    if (action === 'approve') {
      if (review.status === 'APPROVED') {
        return NextResponse.json({ success: false, error: 'Review is already approved' }, { status: 400 })
      }

      await db.$transaction(async (tx) => {
        await tx.review.update({
          where: { id: params.id },
          data: { status: 'APPROVED' },
        })

        const aggregation = await tx.review.aggregate({
          where: { productId: review.productId, status: 'APPROVED' },
          _avg: { rating: true },
          _count: true,
        })

        await tx.product.update({
          where: { id: review.productId },
          data: {
            avgRating: aggregation._avg.rating ?? 0,
            reviewCount: aggregation._count,
          },
        })
      })

      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'REVIEW_APPROVED',
          targetType: 'Review',
          targetId: params.id,
        },
      })

      return NextResponse.json({ success: true, data: { status: 'APPROVED' } })
    }

    if (action === 'reject') {
      await db.review.update({
        where: { id: params.id },
        data: { status: 'REJECTED' },
      })

      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'REVIEW_REJECTED',
          targetType: 'Review',
          targetId: params.id,
        },
      })

      return NextResponse.json({ success: true, data: { status: 'REJECTED' } })
    }

    if (action === 'flag') {
      await db.review.update({
        where: { id: params.id },
        data: { status: 'FLAGGED' },
      })

      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'REVIEW_FLAGGED',
          targetType: 'Review',
          targetId: params.id,
        },
      })

      return NextResponse.json({ success: true, data: { status: 'FLAGGED' } })
    }

    if (action === 'reply') {
      if (!replyText?.trim()) {
        return NextResponse.json({ success: false, error: 'Reply text is required' }, { status: 400 })
      }

      await db.review.update({
        where: { id: params.id },
        data: {
          replyText: replyText.trim(),
          repliedAt: new Date(),
        },
      })

      await db.auditLog.create({
        data: {
          adminId: session.user.id!,
          action: 'REVIEW_REPLIED',
          targetType: 'Review',
          targetId: params.id,
          note: replyText.trim().substring(0, 100),
        },
      })

      return NextResponse.json({ success: true, data: { replied: true } })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Review update error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update review' }, { status: 500 })
  }
}
