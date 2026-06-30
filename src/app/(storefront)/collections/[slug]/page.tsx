import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { PRODUCT_CATEGORIES } from '@/constants'
import ProductCard from '@/components/product/ProductCard'
import type { ProductWithDetails } from '@/types'

const NAMED_COLLECTIONS: Record<string, { title: string; filter: Record<string, unknown>; orderBy: Record<string, string> }> = {
  'best-sellers': {
    title: 'Best Sellers',
    filter: {},
    orderBy: { salesCount: 'desc' },
  },
  'new-arrivals': {
    title: 'New Arrivals',
    filter: {},
    orderBy: { createdAt: 'desc' },
  },
  'under-1500': {
    title: 'Under PKR 1,500',
    filter: {},
    orderBy: { createdAt: 'desc' },
  },
  'his-and-hers': {
    title: 'His & Hers',
    filter: { soldAsPair: true },
    orderBy: { salesCount: 'desc' },
  },
}

const ITEMS_PER_PAGE = 10

interface PageProps {
  params: { slug: string }
  searchParams: { page?: string }
}

export default async function CollectionPage({ params, searchParams }: PageProps) {
  const slug = params.slug
  const page = Math.max(1, parseInt(searchParams.page ?? '1'))

  let title: string
  let productFilter: Prisma.ProductWhereInput
  let orderBy: Prisma.ProductOrderByWithRelationInput

  // Check if it's a named collection
  if (slug in NAMED_COLLECTIONS) {
    const collection = NAMED_COLLECTIONS[slug]

    if (slug === 'under-1500') {
      productFilter = {
        status: 'ACTIVE',
        variants: { some: { price: { lte: 1500 } } },
      }
    } else {
      productFilter = { status: 'ACTIVE', ...collection.filter }
    }

    title = collection.title
    orderBy = collection.orderBy
  } else {
    // Try as category slug
    const category = PRODUCT_CATEGORIES.find((c) => c.value === slug)
    if (!category) notFound()

    const dbCategory = await db.category.findUnique({ where: { slug } })
    if (!dbCategory) notFound()

    title = category.label
    productFilter = { status: 'ACTIVE', categoryId: dbCategory.id }
    orderBy = { salesCount: 'desc' }
  }

  const [total, products] = await Promise.all([
    db.product.count({ where: productFilter }),
    db.product.findMany({
      where: productFilter,
      orderBy,
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
      include: {
        images: { orderBy: { order: 'asc' }, take: 1 },
        variants: {
          select: { id: true, color: true, size: true, material: true, sku: true, price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true },
        },
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
  ])

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <Link href="/products" className="text-xs text-muted-foreground hover:text-brand transition-colors">
          ← All Products
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold text-foreground">{title}</h1>
        <p className="text-xs text-muted-foreground">{total} products</p>
      </div>

      {products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">No products found in this collection.</p>
          <Link href="/products" className="mt-2 inline-block text-sm text-brand hover:underline">
            Browse all products
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product as unknown as ProductWithDetails} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {page > 1 && (
                <Link
                  href={`/collections/${slug}?page=${page - 1}`}
                  className="rounded-md border px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  Previous
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/collections/${slug}?page=${p}`}
                  className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                    p === page ? 'bg-brand text-white border-brand' : 'text-foreground hover:bg-muted'
                  }`}
                >
                  {p}
                </Link>
              ))}
              {page < totalPages && (
                <Link
                  href={`/collections/${slug}?page=${page + 1}`}
                  className="rounded-md border px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
