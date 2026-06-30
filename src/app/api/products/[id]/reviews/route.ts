import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { reviewCreateSchema } from '@/lib/validations/review'
import { reviewLimiter, getIP, rateLimitResponse } from '@/lib/rateLimit'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const productId = params.id

    const [approvedReviews, ratingAgg] = await Promise.all([
      db.review.findMany({
        where: { productId, status: 'APPROVED' },
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
      }),
      db.review.groupBy({
        by: ['rating'],
        where: { productId, status: 'APPROVED' },
        _count: true,
      }),
    ])

    const totalRatings = approvedReviews.length
    const avgRating = totalRatings > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / totalRatings
      : 0

    const distribution = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: ratingAgg.find((r) => r.rating === stars)?._count ?? 0,
    }))

    return NextResponse.json({
      success: true,
      data: { reviews: approvedReviews, avgRating, totalRatings, distribution },
    })
  } catch (error) {
    console.error('Reviews fetch error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const ip = getIP(request)
    const rateLimitResult = await reviewLimiter.limit(ip)
    if (!rateLimitResult.success) return rateLimitResponse()

    const productId = params.id
    const userId = session.user.id

    const body = await request.json()
    const parsed = reviewCreateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Invalid input' }, { status: 400 })
    }

    const { rating, comment, photos } = parsed.data

    // Check user has a delivered/refunded order containing this product
    const qualifyingOrder = await db.order.findFirst({
      where: {
        userId,
        status: { in: ['DELIVERED', 'REFUNDED'] },
        items: { some: { productId } },
      },
    })

    if (!qualifyingOrder) {
      return NextResponse.json({ success: false, error: 'Purchase required to leave a review' }, { status: 403 })
    }

    // Check existing review
    const existing = await db.review.findUnique({
      where: { productId_userId: { productId, userId } },
    })
    if (existing) {
      return NextResponse.json({ success: false, error: 'You have already reviewed this product' }, { status: 409 })
    }

    const settings = await db.storeSettings.findFirst()
    const autoApprove = settings?.autoApproveReviews ?? false
    const status = autoApprove ? 'APPROVED' : 'PENDING'

    const review = await db.review.create({
      data: { productId, userId, rating, comment, photos: photos ?? [], status },
    })

    // If auto-approved, update product averages
    if (autoApprove) {
      const agg = await db.review.aggregate({
        where: { productId, status: 'APPROVED' },
        _avg: { rating: true },
        _count: true,
      })
      await db.product.update({
        where: { id: productId },
        data: {
          avgRating: agg._avg.rating ?? 0,
          reviewCount: agg._count,
        },
      })
    }

    return NextResponse.json({ success: true, data: review }, { status: 201 })
  } catch (error) {
    console.error('Review create error:', error)
    return NextResponse.json({ success: false, error: 'Failed to submit review' }, { status: 500 })
  }
}
