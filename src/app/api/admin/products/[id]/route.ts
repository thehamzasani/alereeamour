import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).optional(),
  soldAsPair: z.boolean().optional(),
  personalizationEnabled: z.boolean().optional(),
  personalizationLabel: z.string().max(100).nullable().optional(),
  giftWrappingEligible: z.boolean().optional(),
  occasions: z.array(z.string()).optional(),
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
  })).min(1, 'At least one variant is required').optional(),
  images: z.array(z.object({
    id: z.string().optional(),
    url: z.string(),
    publicId: z.string(),
    order: z.number().int().min(0),
  })).min(1, 'At least one image is required').optional(),
  relatedProductIds: z.array(z.string()).max(4).optional(),
})

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.adminRole) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (!['SUPER_ADMIN', 'MANAGER', 'STAFF'].includes(session.user.adminRole)) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const product = await db.product.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { order: 'asc' } },
        variants: { orderBy: { createdAt: 'asc' } },
        category: { select: { id: true, name: true, slug: true } },
        relatedProducts: {
          select: { id: true, name: true, slug: true },
          take: 4,
        },
      },
    })

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: product })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch product' }, { status: 500 })
  }
}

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
    const parsed = updateProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0]?.message ?? 'Validation error' }, { status: 400 })
    }

    const existing = await db.product.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    const data = parsed.data

    if (data.slug && data.slug !== existing.slug) {
      const slugExists = await db.product.findUnique({ where: { slug: data.slug } })
      if (slugExists) {
        return NextResponse.json({ success: false, error: 'A product with this slug already exists' }, { status: 409 })
      }
    }

    await db.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = {}

      if (data.name !== undefined) updateData.name = data.name
      if (data.slug !== undefined) updateData.slug = data.slug
      if (data.description !== undefined) updateData.description = data.description
      if (data.categoryId !== undefined) updateData.categoryId = data.categoryId
      if (data.tags !== undefined) updateData.tags = data.tags
      if (data.status !== undefined) updateData.status = data.status
      if (data.soldAsPair !== undefined) updateData.soldAsPair = data.soldAsPair
      if (data.personalizationEnabled !== undefined) updateData.personalizationEnabled = data.personalizationEnabled
      if (data.personalizationLabel !== undefined) updateData.personalizationLabel = data.personalizationLabel
      if (data.giftWrappingEligible !== undefined) updateData.giftWrappingEligible = data.giftWrappingEligible
      if (data.occasions !== undefined) updateData.occasions = data.occasions
      if (data.metaTitle !== undefined) updateData.metaTitle = data.metaTitle
      if (data.metaDescription !== undefined) updateData.metaDescription = data.metaDescription
      if (data.publishedAt !== undefined) {
        updateData.publishedAt = data.publishedAt ? new Date(data.publishedAt) : null
      }

      if (Object.keys(updateData).length > 0) {
        await tx.product.update({
          where: { id: params.id },
          data: updateData,
        })
      }

      // Upsert variants
      if (data.variants) {
        const existingVariants = await tx.productVariant.findMany({
          where: { productId: params.id },
          select: { id: true },
        })
        const existingVariantIds = new Set(existingVariants.map((v) => v.id))
        const incomingIds = new Set(data.variants.filter((v) => v.id).map((v) => v.id!))

        for (const variant of data.variants) {
          const variantData = {
            color: variant.color ?? null,
            size: variant.size ?? null,
            material: variant.material ?? null,
            sku: variant.sku,
            price: variant.price,
            salePrice: variant.salePrice ?? null,
            saleStart: variant.saleStart ? new Date(variant.saleStart) : null,
            saleEnd: variant.saleEnd ? new Date(variant.saleEnd) : null,
            stock: variant.stock,
          }

          if (variant.id && existingVariantIds.has(variant.id)) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: variantData,
            })
          } else {
            await tx.productVariant.create({
              data: { ...variantData, productId: params.id },
            })
          }
        }

        // Delete variants that are no longer present
        const idsToDelete = existingVariants
          .map((v) => v.id)
          .filter((id) => !incomingIds.has(id))
        for (const deleteId of idsToDelete) {
          await tx.productVariant.delete({ where: { id: deleteId } })
        }
      }

      // Replace images
      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: params.id } })
        await tx.productImage.createMany({
          data: data.images.map((img) => ({
            productId: params.id,
            url: img.url,
            publicId: img.publicId,
            order: img.order,
          })),
        })
      }

      // Update related products
      if (data.relatedProductIds !== undefined) {
        await tx.product.update({
          where: { id: params.id },
          data: {
            relatedProducts: {
              set: data.relatedProductIds.map((id) => ({ id })),
            },
          },
        })
      }
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'PRODUCT_UPDATED',
        targetType: 'Product',
        targetId: params.id,
        note: `Updated product "${data.name ?? existing.name}"`,
      },
    })

    return NextResponse.json({ success: true, data: { id: params.id } })
  } catch (error) {
    console.error('Product update error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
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

    const product = await db.product.findUnique({ where: { id: params.id } })
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    if (product.status === 'ARCHIVED') {
      return NextResponse.json({ success: false, error: 'Product is already archived' }, { status: 400 })
    }

    await db.product.update({
      where: { id: params.id },
      data: { status: 'ARCHIVED' },
    })

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'PRODUCT_ARCHIVED',
        targetType: 'Product',
        targetId: params.id,
        note: `Archived product "${product.name}"`,
      },
    })

    return NextResponse.json({ success: true, data: { id: params.id } })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to archive product' }, { status: 500 })
  }
}
