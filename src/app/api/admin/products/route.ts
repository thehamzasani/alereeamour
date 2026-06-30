import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ITEMS_PER_PAGE } from '@/constants'
import { z } from 'zod'

const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  description: z.string(),
  categoryId: z.string(),
  tags: z.array(z.string()).default([]),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('DRAFT'),
  soldAsPair: z.boolean().default(false),
  personalizationEnabled: z.boolean().default(false),
  personalizationLabel: z.string().max(100).nullable().optional(),
  giftWrappingEligible: z.boolean().default(true),
  occasions: z.array(z.string()).default([]),
  metaTitle: z.string().max(200).nullable().optional(),
  metaDescription: z.string().max(500).nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  variants: z.array(z.object({
    id: z.string().optional(),
    color: z.string().nullable().optional(),
    size: z.string().nullable().optional(),
    material: z.string().nullable().optional(),
    sku: z.string().min(1),
    price: z.number().positive(),
    salePrice: z.number().positive().nullable().optional(),
    saleStart: z.string().nullable().optional(),
    saleEnd: z.string().nullable().optional(),
    stock: z.number().int().min(0).default(0),
  })).min(1, 'At least one variant is required'),
  images: z.array(z.object({
    id: z.string().optional(),
    url: z.string(),
    publicId: z.string(),
    order: z.number().int().min(0),
  })).min(1, 'At least one image is required'),
  relatedProductIds: z.array(z.string()).max(4).default([]),
})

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
    const categoryId = searchParams.get('categoryId')
    const stock = searchParams.get('stock')
    const q = searchParams.get('q')

    const where: Record<string, unknown> = {}

    if (status && status !== 'ALL') {
      where.status = status
    }

    if (categoryId && categoryId !== 'ALL') {
      where.categoryId = categoryId
    }

    if (q) {
      where.name = { contains: q, mode: 'insensitive' }
    }

    if (stock === 'inStock') {
      where.variants = { some: { stock: { gt: 0 } } }
    } else if (stock === 'lowStock') {
      where.variants = { some: { stock: { gt: 0, lte: 5 } } }
    } else if (stock === 'outOfStock') {
      where.variants = { none: { stock: { gt: 0 } } }
    }

    const [total, products] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          variants: { select: { id: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { variants: true } },
        },
      }),
    ])

    const mapped = products.map((product) => {
      const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
      const prices = product.variants.map((v) => v.salePrice && new Date() >= (v.saleStart ?? new Date(0)) && new Date() <= (v.saleEnd ?? new Date(8640000000000000)) ? v.salePrice : v.price)
      const minPrice = prices.length > 0 ? Math.min(...prices) : 0
      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        status: product.status,
        image: product.images[0]?.url ?? null,
        category: product.category.name,
        categoryId: product.categoryId,
        variantCount: product._count.variants,
        minPrice,
        totalStock,
        salesCount: product.salesCount,
        reviewCount: product.reviewCount,
        createdAt: product.createdAt,
      }
    })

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
    return NextResponse.json({ success: false, error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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
    const parsed = createProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const { name, slug, description, categoryId, tags, status, soldAsPair, personalizationEnabled, personalizationLabel, giftWrappingEligible, occasions, metaTitle, metaDescription, publishedAt, variants, images, relatedProductIds } = parsed.data

    const existingSlug = await db.product.findUnique({ where: { slug } })
    if (existingSlug) {
      return NextResponse.json({ success: false, error: 'A product with this slug already exists' }, { status: 409 })
    }

    const existingCategory = await db.category.findUnique({ where: { id: categoryId } })
    if (!existingCategory) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    const publishDate = publishedAt ? new Date(publishedAt) : status === 'ACTIVE' ? new Date() : null

    const product = await db.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name,
          slug,
          description,
          categoryId,
          tags,
          status,
          soldAsPair,
          personalizationEnabled,
          personalizationLabel: personalizationLabel ?? null,
          giftWrappingEligible,
          occasions,
          metaTitle: metaTitle ?? null,
          metaDescription: metaDescription ?? null,
          publishedAt: publishDate,
          variants: {
            create: variants.map((v) => ({
              color: v.color ?? null,
              size: v.size ?? null,
              material: v.material ?? null,
              sku: v.sku,
              price: v.price,
              salePrice: v.salePrice ?? null,
              saleStart: v.saleStart ? new Date(v.saleStart) : null,
              saleEnd: v.saleEnd ? new Date(v.saleEnd) : null,
              stock: v.stock,
            })),
          },
          images: {
            create: images.map((img) => ({
              url: img.url,
              publicId: img.publicId,
              order: img.order,
            })),
          },
        },
      })

      if (relatedProductIds.length > 0) {
        await tx.product.update({
          where: { id: created.id },
          data: {
            relatedProducts: { connect: relatedProductIds.map((id) => ({ id })) },
          },
        })
      }

      return created
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'PRODUCT_CREATED',
        targetType: 'Product',
        targetId: product.id,
        note: `Created product "${name}"`,
      },
    })

    return NextResponse.json({ success: true, data: { id: product.id } }, { status: 201 })
  } catch (error) {
    console.error('Product create error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 })
  }
}
