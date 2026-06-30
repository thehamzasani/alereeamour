import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')

    if (!q || q.length < 2) {
      return NextResponse.json({ success: false, error: 'Query must be at least 2 characters' }, { status: 400 })
    }

    const query = q.trim()

    const [products, categories] = await Promise.all([
      db.product.findMany({
        where: {
          status: 'ACTIVE',
          name: { contains: query, mode: 'insensitive' },
        },
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          variants: {
            select: { id: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true },
          },
        },
        take: 6,
        orderBy: { salesCount: 'desc' },
      }),
      db.category.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
        },
        take: 3,
      }),
    ])

    return NextResponse.json({
      success: true,
      data: { products, categories },
      meta: { query },
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 })
  }
}
