'use client'

import { Suspense, useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, Loader2, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import ProductCard from '@/components/product/ProductCard'
import EmptyState from '@/components/shared/EmptyState'
import { useDebounce } from '@/hooks/useDebounce'
import type { ProductWithDetails } from '@/types'

interface CategoryData {
  id: string
  name: string
  slug: string
}

interface SearchResult {
  products: ProductWithDetails[]
  categories: CategoryData[]
}

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQ = searchParams.get('q') || ''

  const [query, setQuery] = useState(initialQ)
  const debouncedQuery = useDebounce(query, 400)
  const [results, setResults] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const performSearch = useCallback(async (q: string) => {
    if (!q || q.length < 2) {
      setResults(null)
      setSearched(false)
      return
    }

    setLoading(true)
    setSearched(true)

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      if (data.success) {
        setResults(data.data)
      } else {
        setResults({ products: [], categories: [] })
      }
    } catch {
      setResults({ products: [], categories: [] })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    if (debouncedQuery) {
      params.set('q', debouncedQuery)
    } else {
      params.delete('q')
    }
    router.replace(`/search?${params.toString()}`, { scroll: false })
    performSearch(debouncedQuery)
  }, [debouncedQuery, performSearch, router, searchParams])

  const hasResults = results && (results.products.length > 0 || results.categories.length > 0)

  return (
    <>
      <div className="relative mx-auto mb-6 max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products..."
          className="pl-9 pr-9"
          autoFocus
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-brand" />
        </div>
      )}

      {!searched && !loading && (
        <div className="py-12 text-center">
          <Search className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Start typing to search products</p>
        </div>
      )}

      {searched && !loading && hasResults && results && (
        <>
          {results.categories.length > 0 && (
            <div className="mb-6">
              <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Categories</p>
              <div className="flex flex-wrap gap-2">
                {results.categories.map((cat) => (
                  <Link key={cat.slug} href={`/collections/${cat.slug}`}>
                    <Badge variant="secondary" className="cursor-pointer px-3 py-1.5 text-xs hover:bg-muted transition-colors">
                      {cat.name}
                    </Badge>
                  </Link>
                ))}
              </div>
              <Separator className="my-4" />
            </div>
          )}

          {results.products.length > 0 ? (
            <>
              <p className="mb-4 text-xs text-muted-foreground">
                {results.products.length} product{results.products.length > 1 ? 's' : ''} found
              </p>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {results.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={Search}
              title="No products found"
              description={`We couldn't find any results for "${debouncedQuery}". Try different keywords.`}
              action={{ label: 'Browse All', href: '/products' }}
            />
          )}
        </>
      )}

      {searched && !loading && !hasResults && !results?.products.length && !results?.categories.length && (
        <EmptyState
          icon={Search}
          title="No results"
          description={`We couldn't find anything for "${debouncedQuery}".`}
          action={{ label: 'Browse All', href: '/products' }}
        />
      )}
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Suspense fallback={<div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-brand" /></div>}>
        <SearchContent />
      </Suspense>
    </div>
  )
}
