import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { productQuerySchema } from '@/lib/validations/product'
import { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const parsed = productQuerySchema.safeParse(Object.fromEntries(searchParams))
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid query parameters' }, { status: 400 })
    }

    const { category, occasion, q, priceMin, priceMax, inStock, personalization, sort, page, limit } = parsed.data

    const where: Prisma.ProductWhereInput = { status: 'ACTIVE' }

    if (category) {
      where.category = { slug: category }
    }

    if (occasion) {
      where.occasions = { has: occasion }
    }

    if (q) {
      where.name = { contains: q, mode: 'insensitive' }
    }

    if (personalization) {
      where.personalizationEnabled = true
    }

    if (priceMin !== undefined || priceMax !== undefined) {
      where.variants = {
        some: {
          ...(priceMin !== undefined && { price: { gte: priceMin } }),
          ...(priceMax !== undefined && { price: { lte: priceMax } }),
        },
      }
    }

    if (inStock) {
      where.variants = {
        ...(where.variants as Prisma.ProductVariantListRelationFilter || {}),
        some: {
          ...((where.variants as Prisma.ProductVariantListRelationFilter)?.some as Prisma.ProductVariantWhereInput || {}),
          stock: { gt: 0 },
        },
      }
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput[] = []
    switch (sort) {
      case 'price-asc':
        orderBy.push({ variants: { _count: 'asc' } })
        break
      case 'price-desc':
        orderBy.push({ variants: { _count: 'desc' } })
        break
      case 'best-selling':
        orderBy.push({ salesCount: 'desc' })
        break
      case 'newest':
      default:
        orderBy.push({ createdAt: 'desc' })
        break
    }

    const [total, products] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          variants: { select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      data: products,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Products fetch error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch products' }, { status: 500 })
  }
}
