'use client'

import Link from 'next/link'
import { Heart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import EmptyState from '@/components/shared/EmptyState'
import { useWishlist } from '@/hooks/useWishlist'
import { formatPrice, getEffectivePrice } from '@/lib/utils'
import type { ProductVariantData } from '@/types'

interface WishlistItem {
  id: string
  productId: string
  product: {
    id: string
    name: string
    slug: string
    images: { url: string }[]
    avgRating: number
    reviewCount: number
    variants: ProductVariantData[]
  }
}

export default function WishlistPage() {
  const { items, toggle, isLoading } = useWishlist()

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-lg border bg-card">
              <div className="h-44 rounded-t-lg bg-muted" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save your favorite items and come back to them later."
          action={{ label: 'Discover Products', href: '/products' }}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 font-display text-2xl font-bold text-foreground">My Wishlist ({items.length})</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {(items as WishlistItem[]).map((item) => {
          const cheapestVariant = item.product.variants.reduce((min, v) =>
            v.price < min.price ? v : min
          , item.product.variants[0])
          const price = cheapestVariant ? getEffectivePrice(cheapestVariant) : 0
          const image = item.product.images[0]

          return (
            <div key={item.id} className="group relative rounded-lg border bg-card">
              <Link href={`/products/${item.product.slug}`} className="block">
                <div className="relative h-44 overflow-hidden rounded-t-lg bg-muted">
                  {image && (
                    <Image
                      src={image.url}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                  )}
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-brand transition-colors">
                    {item.product.name}
                  </h3>
                  <p className="mt-1 font-accent text-base font-semibold text-foreground">
                    {formatPrice(price)}
                  </p>
                </div>
              </Link>
              <button
                onClick={() => toggle(item.productId)}
                className="absolute right-2 top-2 rounded-full bg-background/80 p-1.5 text-muted-foreground hover:text-destructive hover:bg-background transition-colors"
                aria-label="Remove from wishlist"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <Button
                asChild
                size="sm"
                variant="secondary"
                className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Link href={`/products/${item.product.slug}`}>View Product</Link>
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
