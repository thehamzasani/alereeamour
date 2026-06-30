import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ITEMS_PER_PAGE } from '@/constants'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    const role = session.user.adminRole
    if (role !== 'SUPER_ADMIN' && role !== 'MANAGER') {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const status = searchParams.get('status')

    const where: Record<string, unknown> = {}
    if (status && status !== 'ALL') {
      where.status = status
    }

    const [total, reviews] = await Promise.all([
      db.review.count({ where }),
      db.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              images: { orderBy: { order: 'asc' }, take: 1 },
            },
          },
          user: {
            select: { id: true, name: true, image: true },
          },
        },
      }),
    ])

    const mapped = reviews.map((review) => ({
      id: review.id,
      productId: review.productId,
      productName: review.product.name,
      productSlug: review.product.slug,
      productImage: review.product.images[0]?.url ?? null,
      userId: review.userId,
      userName: review.user.name,
      userImage: review.user.image,
      rating: review.rating,
      comment: review.comment,
      photos: review.photos,
      photoCount: review.photos.length,
      status: review.status,
      replyText: review.replyText,
      repliedAt: review.repliedAt,
      createdAt: review.createdAt,
    }))

    return NextResponse.json({
      success: true,
      data: mapped,
      meta: {
        total,
        page,
        limit: ITEMS_PER_PAGE,
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
      },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch reviews' }, { status: 500 })
  }
}
