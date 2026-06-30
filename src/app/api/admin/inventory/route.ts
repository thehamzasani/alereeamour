import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { sendBackInStockEmail } from '@/lib/emails'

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
    const lowStock = searchParams.get('lowStock')
    const outOfStock = searchParams.get('outOfStock')
    const q = searchParams.get('q')
    const threshold = parseInt(searchParams.get('threshold') ?? '5')

    const where: Record<string, unknown> = {}

    if (outOfStock === 'true') {
      where.stock = 0
    } else if (lowStock === 'true') {
      where.stock = { gt: 0, lte: threshold }
    }

    if (q) {
      where.OR = [
        { sku: { contains: q, mode: 'insensitive' } },
        { product: { name: { contains: q, mode: 'insensitive' } } },
      ]
    }

    const variants = await db.productVariant.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: { orderBy: { order: 'asc' }, take: 1 },
          },
        },
      },
    })

    const mapped = variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      productName: v.product.name,
      productSlug: v.product.slug,
      productImage: v.product.images[0]?.url ?? null,
      color: v.color,
      size: v.size,
      material: v.material,
      sku: v.sku,
      price: v.price,
      stock: v.stock,
    }))

    return NextResponse.json({ success: true, data: mapped })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch inventory' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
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
    const { updates } = body

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No updates provided' }, { status: 400 })
    }

    const previousStocks: Record<string, number> = {}

    await db.$transaction(async (tx) => {
      for (const update of updates) {
        const { variantId, newStock } = update

        if (!variantId || typeof newStock !== 'number' || newStock < 0 || !Number.isInteger(newStock)) {
          throw new Error(`Invalid update for variant ${variantId ?? 'unknown'}`)
        }

        const variant = await tx.productVariant.findUnique({
          where: { id: variantId },
          select: { id: true, stock: true },
        })

        if (!variant) {
          throw new Error(`Variant not found: ${variantId}`)
        }

        previousStocks[variantId] = variant.stock

        await tx.productVariant.update({
          where: { id: variantId },
          data: { stock: newStock },
        })
      }
    })

    // After transaction commits: send back-in-stock notifications
    const restoredVariants = updates.filter((u: { variantId: string; newStock: number }) => {
      const prev = previousStocks[u.variantId]
      return prev === 0 && u.newStock > 0
    })

    if (restoredVariants.length > 0) {
      for (const rv of restoredVariants) {
        const notifications = await db.backInStockNotification.findMany({
          where: { variantId: rv.variantId, notified: false },
          include: { product: { select: { name: true } } },
        })

        for (const n of notifications) {
          await sendBackInStockEmail({ email: n.email }, n.product.name)
        }

        if (notifications.length > 0) {
          await db.backInStockNotification.updateMany({
            where: { variantId: rv.variantId, notified: false },
            data: { notified: true },
          })
        }
      }
    }

    await db.auditLog.create({
      data: {
        adminId: session.user.id!,
        action: 'INVENTORY_UPDATED',
        targetType: 'Inventory',
        targetId: 'bulk',
        note: `Updated ${updates.length} variant(s)`,
      },
    })

    return NextResponse.json({ success: true, data: { updated: updates.length } })
  } catch (error) {
    console.error('Inventory update error:', error)
    const message = error instanceof Error ? error.message : 'Failed to update inventory'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
