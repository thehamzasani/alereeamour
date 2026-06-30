import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await db.product.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
        status: 'ACTIVE',
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        variants: { select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
        category: { select: { id: true, name: true, slug: true } },
        reviews: {
          where: { status: 'APPROVED' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            user: { select: { id: true, name: true, image: true } },
          },
        },
        relatedProducts: {
          where: { status: 'ACTIVE' },
          take: 4,
          include: {
            images: { orderBy: { order: 'asc' }, take: 1 },
            variants: { select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: product })
  } catch (error) {
    console.error('Product fetch error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch product' }, { status: 500 })
  }
}
