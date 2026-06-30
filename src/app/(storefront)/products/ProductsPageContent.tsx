'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import ProductCard from '@/components/product/ProductCard'
import OccasionFilter from '@/components/shared/OccasionFilter'
import EmptyState from '@/components/shared/EmptyState'
import { ShoppingBag } from 'lucide-react'
import { OCCASIONS, PRODUCT_CATEGORIES } from '@/constants'
import type { ProductWithDetails, PaginationMeta } from '@/types'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
]

const ITEMS_PER_PAGE = 10

export default function ProductsPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [products, setProducts] = useState<ProductWithDetails[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: ITEMS_PER_PAGE, totalPages: 0 })
  const [loading, setLoading] = useState(true)

  const category = searchParams.get('category') ?? undefined
  const occasion = searchParams.get('occasion') ?? undefined
  const q = searchParams.get('q') ?? undefined
  const priceMin = searchParams.get('priceMin') ?? undefined
  const priceMax = searchParams.get('priceMax') ?? undefined
  const inStock = searchParams.get('inStock') === 'true'
  const personalization = searchParams.get('personalization') === 'true'
  const sort = searchParams.get('sort') ?? 'newest'
  const page = parseInt(searchParams.get('page') ?? '1')

  const setParams = useCallback(
    (params: Record<string, string | undefined>) => {
      const newParams = new URLSearchParams(searchParams.toString())
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === '') {
          newParams.delete(key)
        } else {
          newParams.set(key, value)
        }
      })
      newParams.delete('page')
      router.push(`${pathname}?${newParams.toString()}`)
    },
    [searchParams, router, pathname]
  )

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (occasion) params.set('occasion', occasion)
    if (q) params.set('q', q)
    if (priceMin) params.set('priceMin', priceMin)
    if (priceMax) params.set('priceMax', priceMax)
    if (inStock) params.set('inStock', 'true')
    if (personalization) params.set('personalization', 'true')
    params.set('sort', sort)
    params.set('page', String(page))
    params.set('limit', String(ITEMS_PER_PAGE))

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setProducts(json.data)
          setMeta(json.meta)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [category, occasion, q, priceMin, priceMax, inStock, personalization, sort, page])

  const hasFilters = !!category || !!occasion || !!q || !!priceMin || !!priceMax || inStock || personalization

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {q
              ? `Search: "${q}"`
              : category
                ? PRODUCT_CATEGORIES.find((c) => c.value === category)?.label ?? category
                : occasion
                  ? OCCASIONS.find((o) => o.value === occasion)?.label ?? occasion
                  : 'All Products'}
          </h1>
          {!loading && <p className="text-sm text-muted-foreground">{meta.total} products</p>}
        </div>
        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={(v) => setParams({ sort: v })}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetHeader className="border-b px-4 py-4">
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="p-4">
                <FilterPanel
                  category={category}
                  inStock={inStock}
                  personalization={personalization}
                  priceMin={priceMin}
                  priceMax={priceMax}
                  onCategoryChange={(v) => setParams({ category: v })}
                  onInStockChange={(v) => setParams({ inStock: v ? 'true' : undefined })}
                  onPersonalizationChange={(v) => setParams({ personalization: v ? 'true' : undefined })}
                  onPriceMinChange={(v) => setParams({ priceMin: v })}
                  onPriceMaxChange={(v) => setParams({ priceMax: v })}
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="mb-6">
        <OccasionFilter />
      </div>

      <div className="flex gap-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <FilterPanel
            category={category}
            inStock={inStock}
            personalization={personalization}
            priceMin={priceMin}
            priceMax={priceMax}
            onCategoryChange={(v) => setParams({ category: v })}
            onInStockChange={(v) => setParams({ inStock: v ? 'true' : undefined })}
            onPersonalizationChange={(v) => setParams({ personalization: v ? 'true' : undefined })}
            onPriceMinChange={(v) => setParams({ priceMin: v })}
            onPriceMaxChange={(v) => setParams({ priceMax: v })}
          />
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-lg border bg-card">
                  <div className="h-56 rounded-t-lg bg-muted" />
                  <div className="space-y-2 p-3">
                    <div className="h-4 w-3/4 rounded bg-muted" />
                    <div className="h-3 w-1/2 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No products found"
              description="Try adjusting your filters or search query."
              action={hasFilters ? { label: 'Clear Filters', href: pathname } : undefined}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      const p = new URLSearchParams(searchParams.toString())
                      p.set('page', String(page - 1))
                      router.push(`${pathname}?${p.toString()}`)
                    }}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                    <Button
                      key={p}
                      variant={p === page ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const params = new URLSearchParams(searchParams.toString())
                        params.set('page', String(p))
                        router.push(`${pathname}?${params.toString()}`)
                      }}
                    >
                      {p}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= meta.totalPages}
                    onClick={() => {
                      const p = new URLSearchParams(searchParams.toString())
                      p.set('page', String(page + 1))
                      router.push(`${pathname}?${p.toString()}`)
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterPanel({
  category,
  inStock,
  personalization,
  priceMin,
  priceMax,
  onCategoryChange,
  onInStockChange,
  onPersonalizationChange,
  onPriceMinChange,
  onPriceMaxChange,
}: {
  category?: string
  inStock: boolean
  personalization: boolean
  priceMin?: string
  priceMax?: string
  onCategoryChange: (v: string | undefined) => void
  onInStockChange: (v: boolean) => void
  onPersonalizationChange: (v: boolean) => void
  onPriceMinChange: (v: string | undefined) => void
  onPriceMaxChange: (v: string | undefined) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <h4 className="mb-2 text-sm font-semibold text-foreground">Category</h4>
        <div className="flex flex-wrap gap-1.5">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onCategoryChange(category === cat.value ? undefined : cat.value)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                category === cat.value
                  ? 'bg-brand text-white'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 text-sm font-semibold text-foreground">Price Range</h4>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={priceMin ?? ''}
            onChange={(e) => onPriceMinChange(e.target.value || undefined)}
            className="h-8 text-xs"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={priceMax ?? ''}
            onChange={(e) => onPriceMaxChange(e.target.value || undefined)}
            className="h-8 text-xs"
          />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="in-stock" className="text-sm text-foreground cursor-pointer">In Stock Only</Label>
        <Switch id="in-stock" checked={inStock} onCheckedChange={onInStockChange} />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="personalizable" className="text-sm text-foreground cursor-pointer">Personalizable</Label>
        <Switch id="personalizable" checked={personalization} onCheckedChange={onPersonalizationChange} />
      </div>
    </div>
  )
}
