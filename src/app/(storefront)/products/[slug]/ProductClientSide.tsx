'use client'

import { useState, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Minus, Plus } from 'lucide-react'
import { getEffectivePrice, formatPrice, isSaleActive } from '@/lib/utils'
import ProductVariantSelector from '@/components/product/ProductVariantSelector'
import PersonalizationInput from '@/components/product/PersonalizationInput'
import GiftWrapToggle from '@/components/product/GiftWrapToggle'
import AddToCartButton from '@/components/product/AddToCartButton'
import WishlistButton from '@/components/product/WishlistButton'
import ShareButton from '@/components/product/ShareButton'
import SizeGuideModal from '@/components/product/SizeGuideModal'
import StickyAddToCart from '@/components/product/StickyAddToCart'
import type { ProductWithDetails } from '@/types'

interface ProductClientSideProps {
  product: ProductWithDetails
  canReview: boolean
}

export default function ProductClientSide({ product }: ProductClientSideProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0])
  const [quantity, setQuantity] = useState(1)
  const [personalizationText, setPersonalizationText] = useState('')
  const [giftWrap, setGiftWrap] = useState(false)
  const [giftMessage, setGiftMessage] = useState('')
  const sentinelRef = useRef<HTMLDivElement>(null)

  const effectivePrice = selectedVariant ? getEffectivePrice(selectedVariant) : 0
  const originalPrice = selectedVariant?.price ?? 0
  const onSale = selectedVariant ? isSaleActive(selectedVariant) : false
  const maxStock = selectedVariant?.stock ?? 0

  const addToCartProps = {
    variantId: selectedVariant?.id ?? '',
    productId: product.id,
    personalizationText: personalizationText || undefined,
    giftWrap: giftWrap || undefined,
    giftMessage: giftMessage || undefined,
    outOfStock: maxStock === 0,
  }

  return (
    <>
      <div ref={sentinelRef} />
      <div className="mt-6 space-y-6">
        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="font-accent text-3xl font-bold text-foreground">
            {formatPrice(effectivePrice)}
          </span>
          {onSale && (
            <span className="font-accent text-lg text-muted-foreground line-through">
              {formatPrice(originalPrice)}
            </span>
          )}
          {onSale && (
            <Badge className="bg-brand text-white text-xs">
              {Math.round((1 - effectivePrice / originalPrice) * 100)}% OFF
            </Badge>
          )}
        </div>

        {/* Variant Selector */}
        <ProductVariantSelector
          variants={product.variants}
          selectedId={selectedVariant?.id}
          onSelect={(v) => {
            setSelectedVariant(v)
            setQuantity(1)
          }}
        />

        {/* Personalization */}
        {product.personalizationEnabled && (
          <PersonalizationInput
            label={product.personalizationLabel ?? 'Personalization'}
            value={personalizationText}
            onChange={setPersonalizationText}
          />
        )}

        {/* Gift Message */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">Gift Message (optional)</p>
          <textarea
            value={giftMessage}
            onChange={(e) => setGiftMessage(e.target.value.slice(0, 150))}
            placeholder="Write a short gift message..."
            rows={2}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
            maxLength={150}
          />
          <p className="text-right text-xs text-muted-foreground">{giftMessage.length}/150</p>
        </div>

        {/* Gift Wrap */}
        {product.giftWrappingEligible && (
          <GiftWrapToggle checked={giftWrap} onToggle={setGiftWrap} />
        )}

        {/* Quantity */}
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">Quantity</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="flex h-9 w-12 items-center justify-center rounded-md border bg-background text-sm font-medium">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
              disabled={quantity >= maxStock}
              className="flex h-9 w-9 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Add to Cart + Wishlist + Share */}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            {selectedVariant ? (
              <AddToCartButton {...addToCartProps} />
            ) : (
              <Button disabled className="w-full">Select Options</Button>
            )}
          </div>
          <WishlistButton productId={product.id} size="md" />
          <ShareButton productName={product.name} productSlug={product.slug} />
        </div>

        {/* Size Guide / SKU */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <SizeGuideModal />
          {selectedVariant && (
            <span>SKU: {selectedVariant.sku}</span>
          )}
        </div>
      </div>

      {/* Sticky Add To Cart (mobile) */}
      <StickyAddToCart
        productName={product.name}
        selectedVariant={selectedVariant}
        addToCartProps={addToCartProps}
        sentinelRef={sentinelRef}
      />
    </>
  )
}
