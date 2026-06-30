import { notFound } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Star, ShieldCheck, Truck, RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import ProductGallery from '@/components/product/ProductGallery'
import ProductCard from '@/components/product/ProductCard'
import ReviewSection from '@/components/product/ReviewSection'
import ProductClientSide from './ProductClientSide'
import type { ProductWithDetails } from '@/types'

const trustBadges = [
  { icon: ShieldCheck, label: 'Secure Payment', description: 'PayFast encrypted checkout' },
  { icon: Truck, label: 'Free Shipping', description: 'Above PKR 2,000' },
  { icon: RotateCcw, label: 'Easy Returns', description: '7-day return policy' },
]

interface PageProps {
  params: { slug: string }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const product = await db.product.findFirst({
    where: { slug: params.slug, status: 'ACTIVE' },
    include: {
      images: { orderBy: { order: 'asc' } },
      variants: {
        select: {
          id: true, color: true, size: true, material: true, sku: true,
          price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true,
        },
      },
      category: { select: { id: true, name: true, slug: true } },
      reviews: {
        where: { status: 'APPROVED' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      relatedProducts: {
        where: { status: 'ACTIVE' },
        take: 4,
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          variants: {
            select: {
              id: true, color: true, size: true, material: true, sku: true,
              price: true, salePrice: true, saleStart: true, saleEnd: true, stock: true,
            },
          },
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  })

  if (!product) notFound()

  const session = await auth()
  let canReview = false
  if (session?.user?.id) {
    const qualifyingOrder = await db.order.findFirst({
      where: {
        userId: session.user.id,
        status: { in: ['DELIVERED', 'REFUNDED'] },
        items: { some: { productId: product.id } },
      },
    })
    canReview = !!qualifyingOrder
  }

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)

  // Serialize for client components
  const serialized = JSON.parse(JSON.stringify(product)) as ProductWithDetails

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-brand transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand transition-colors">Products</Link>
        <span>/</span>
        <Link
          href={`/products?category=${product.category.slug}`}
          className="hover:text-brand transition-colors"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <ProductGallery images={serialized.images} />

        {/* Product Info */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground lg:text-3xl">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="mt-2 flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      'h-4 w-4',
                      i < Math.round(product.avgRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/30'
                    )}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.avgRating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Stock Badge */}
            <div className="mt-2">
              {totalStock === 0 ? (
                <Badge variant="destructive">Out of Stock</Badge>
              ) : totalStock <= 5 ? (
                <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                  Only {totalStock} left!
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  In Stock
                </Badge>
              )}
            </div>
          </div>

          <ProductClientSide product={serialized} canReview={canReview} />
        </div>
      </div>

      {/* Trust Badges */}
      <div className="mt-8 grid grid-cols-3 gap-4 rounded-lg border bg-card p-4">
        {trustBadges.map((badge) => {
          const Icon = badge.icon
          return (
            <div key={badge.label} className="text-center">
              <Icon className="mx-auto mb-1 h-5 w-5 text-brand" />
              <p className="text-xs font-medium text-foreground">{badge.label}</p>
              <p className="text-[10px] text-muted-foreground">{badge.description}</p>
            </div>
          )
        })}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="description" className="mt-8">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="size-guide">Size Guide</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
          <TabsTrigger value="shipping">Shipping Info</TabsTrigger>
        </TabsList>
        <TabsContent value="description" className="mt-4">
          <div className="prose prose-sm max-w-none text-muted-foreground dark:prose-invert">
            {product.description.split('\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="size-guide" className="mt-4">
          <div className="space-y-6">
            <div>
              <h4 className="mb-2 text-sm font-semibold text-foreground">Bracelets</h4>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted">
                      <th className="px-4 py-2 text-left font-medium text-foreground">Size</th>
                      <th className="px-4 py-2 text-left font-medium text-foreground">Wrist Circumference</th>
                      <th className="px-4 py-2 text-left font-medium text-foreground">Fit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[['S', '14-15 cm', 'Tight'], ['M', '16-17 cm', 'Standard'], ['L', '18-19 cm', 'Loose'], ['XL', '20-21 cm', 'Extra Loose']].map(([size, circ, fit]) => (
                      <tr key={size} className="border-t">
                        <td className="px-4 py-2 font-medium text-foreground">{size}</td>
                        <td className="px-4 py-2 text-muted-foreground">{circ}</td>
                        <td className="px-4 py-2 text-muted-foreground">{fit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-semibold text-foreground">Rings</h4>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted">
                      <th className="px-4 py-2 text-left font-medium text-foreground">Size</th>
                      <th className="px-4 py-2 text-left font-medium text-foreground">Circumference</th>
                      <th className="px-4 py-2 text-left font-medium text-foreground">Diameter</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[['6', '5.0 cm', '1.6 cm'], ['7', '5.4 cm', '1.7 cm'], ['8', '5.7 cm', '1.8 cm'], ['9', '6.0 cm', '1.9 cm'], ['10', '6.3 cm', '2.0 cm']].map(([size, circ, diam]) => (
                      <tr key={size} className="border-t">
                        <td className="px-4 py-2 font-medium text-foreground">{size}</td>
                        <td className="px-4 py-2 text-muted-foreground">{circ}</td>
                        <td className="px-4 py-2 text-muted-foreground">{diam}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="rounded-lg bg-brand-light/20 p-4">
              <h4 className="mb-1 text-sm font-semibold text-foreground">How to Measure</h4>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                <li>Use a flexible measuring tape or a piece of string.</li>
                <li>Wrap around the widest part of your wrist or the base of your finger.</li>
                <li>Mark where it overlaps and measure against a ruler.</li>
                <li>If between sizes, choose the larger size for comfort.</li>
              </ul>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="reviews" className="mt-4">
          <ReviewSection productId={product.id} avgRating={product.avgRating} reviewCount={product.reviewCount} canReview={canReview} />
        </TabsContent>
        <TabsContent value="shipping" className="mt-4">
          <div className="space-y-3 text-sm text-muted-foreground">
            <p><strong>Free shipping</strong> on orders above PKR 2,000.</p>
            <p>Orders are processed within 1-2 business days.</p>
            <p>Delivery typically takes 2-5 business days across Pakistan.</p>
            <p>Lahore: 1-2 business days · Other Punjab/Karachi: 2-3 days · Other regions: 3-5 days</p>
            <p>Cash on Delivery (COD) available nationwide with a nominal fee.</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Related Products */}
      {product.relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 font-display text-xl font-bold text-foreground">Complete the Pair</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {serialized.relatedProducts?.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
