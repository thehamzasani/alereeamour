'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingBag, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn, getEffectivePrice, formatPrice, isSaleActive } from '@/lib/utils'
import WishlistButton from '@/components/product/WishlistButton'
import { useCart } from '@/hooks/useCart'
import { toast } from 'sonner'
import type { ProductWithDetails } from '@/types'

interface ProductCardProps {
  product: ProductWithDetails
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const [isHovered, setIsHovered] = useState(false)
  const [adding, setAdding] = useState(false)

  const cheapestVariant = product.variants.reduce((min, v) =>
    v.price < min.price ? v : min
  , product.variants[0])

  const onSale = cheapestVariant && isSaleActive(cheapestVariant)
  const isNew = product.publishedAt
    ? (new Date().getTime() - new Date(product.publishedAt).getTime()) / (1000 * 60 * 60 * 24) < 7
    : false

  const displayPrice = cheapestVariant ? getEffectivePrice(cheapestVariant) : 0
  const originalPrice = cheapestVariant?.price ?? 0
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
  const firstImage = product.images[0]
  const secondImage = product.images[1]

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (adding || totalStock === 0 || !cheapestVariant) return
    setAdding(true)
    addItem(
      { productId: product.id, variantId: cheapestVariant.id },
      {
        onSuccess: () => {
          toast.success('Added to cart! 🛍')
          setAdding(false)
        },
        onError: () => {
          toast.error('Failed to add to cart')
          setAdding(false)
        },
      }
    )
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col rounded-lg border bg-card transition-shadow hover:shadow-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image */}
      <div className="relative h-56 overflow-hidden rounded-t-lg bg-muted">
        {firstImage ? (
          <>
            <Image
              src={firstImage.url}
              alt={product.name}
              fill
              className={cn(
                'object-cover transition-opacity duration-300',
                secondImage && isHovered ? 'opacity-0' : 'opacity-100'
              )}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            {secondImage && (
              <Image
                src={secondImage.url}
                alt={`${product.name} alternate view`}
                fill
                className={cn(
                  'object-cover transition-opacity duration-300',
                  isHovered ? 'opacity-100' : 'opacity-0'
                )}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {onSale && (
            <Badge className="bg-brand text-white text-[10px] px-1.5 py-0.5">Sale</Badge>
          )}
          {isNew && (
            <Badge className="bg-brand-gold text-white text-[10px] px-1.5 py-0.5">New</Badge>
          )}
          {product.soldAsPair && (
            <Badge className="bg-purple-500 text-white text-[10px] px-1.5 py-0.5">His &amp; Hers</Badge>
          )}
          {product.salesCount > 50 && (
            <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5">Best Seller</Badge>
          )}
        </div>

        {/* Wishlist */}
        <div className="absolute right-2 top-2">
          <WishlistButton productId={product.id} />
        </div>

        {/* Quick Add (on hover) */}
        <div
          className={cn(
            'absolute bottom-0 left-0 right-0 p-2 transition-transform duration-200',
            isHovered ? 'translate-y-0' : 'translate-y-full'
          )}
        >
          <Button
            size="sm"
            className="w-full bg-background/90 text-foreground backdrop-blur-sm hover:bg-background"
            onClick={handleQuickAdd}
            disabled={adding || totalStock === 0}
          >
            <ShoppingBag className="mr-1.5 h-3.5 w-3.5" />
            {totalStock === 0 ? 'Out of Stock' : 'Quick Add'}
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-[13px] font-medium text-foreground group-hover:text-brand transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="mt-1 flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs text-muted-foreground">
              {product.avgRating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}

        {/* Price */}
        <div className="mt-auto pt-2">
          {onSale ? (
            <div className="flex items-center gap-1.5">
              <span className="font-accent text-base font-semibold text-brand">
                {formatPrice(displayPrice)}
              </span>
              <span className="font-accent text-sm text-muted-foreground line-through">
                {formatPrice(originalPrice)}
              </span>
            </div>
          ) : (
            <span className="font-accent text-base font-semibold text-foreground">
              {formatPrice(displayPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
