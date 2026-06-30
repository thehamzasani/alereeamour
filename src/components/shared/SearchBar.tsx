'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useDebounce } from '@/hooks/useDebounce'
import { getEffectivePrice, formatPrice } from '@/lib/utils'

interface SearchResult {
  id: string
  name: string
  slug: string
  images: { url: string }[]
  variants: { price: number; salePrice?: number | null; saleStart?: string | null; saleEnd?: string | null }[]
}

export default function SearchBar() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const debouncedQuery = useDebounce(query, 300)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([])
      return
    }
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then((res) => res.json())
      .then((data) => setResults(data.data ?? data.products ?? data.items ?? data.results ?? []))
      .catch(() => setResults([]))
  }, [debouncedQuery])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      setOpen(false)
      setQuery('')
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/15">
          <Search className="h-4 w-4" />
          <span className="sr-only">Search</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end" sideOffset={8}>
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="border-0 pl-9 pr-8 shadow-none focus-visible:ring-0"
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
        {results.length > 0 && (
          <div className="max-h-64 overflow-y-auto border-t">
            {results.map((product) => {
              const effPrice = product.variants[0]
                ? getEffectivePrice(product.variants[0] as Parameters<typeof getEffectivePrice>[0])
                : 0
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={() => { setOpen(false); setQuery('') }}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted transition-colors"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-muted">
                    {product.images[0] && (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{formatPrice(effPrice)}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
        {debouncedQuery && results.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            No results found for &quot;{debouncedQuery}&quot;
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
