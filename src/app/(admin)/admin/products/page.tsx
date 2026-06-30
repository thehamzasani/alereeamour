'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Copy, Archive, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import DataTable from '@/components/admin/DataTable'
import { formatPrice, cn } from '@/lib/utils'
import { PRODUCT_CATEGORIES } from '@/constants'
import { toast } from 'sonner'

interface ProductRow {
  id: string
  name: string
  slug: string
  status: string
  image: string | null
  category: string
  categoryId: string
  variantCount: number
  minPrice: number
  totalStock: number
  salesCount: number
  reviewCount: number
  createdAt: string
}

const STATUS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
]

const STOCK_FILTERS = [
  { value: '', label: 'All Stock' },
  { value: 'inStock', label: 'In Stock' },
  { value: 'lowStock', label: 'Low Stock (≤5)' },
  { value: 'outOfStock', label: 'Out of Stock' },
]

function getStockColor(stock: number): string {
  if (stock === 0) return 'text-red-600 dark:text-red-400'
  if (stock <= 10) return 'text-amber-600 dark:text-amber-400'
  return 'text-green-600 dark:text-green-400'
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'ACTIVE':
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Active</Badge>
    case 'DRAFT':
      return <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-300">Draft</Badge>
    case 'ARCHIVED':
      return <Badge variant="secondary" className="text-muted-foreground">Archived</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function AdminProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState<ProductRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState('ALL')
  const [categoryId, setCategoryId] = useState('ALL')
  const [stock, setStock] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [status, categoryId, stock, debouncedSearch])

  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (status !== 'ALL') params.set('status', status)
      if (categoryId !== 'ALL') params.set('categoryId', categoryId)
      if (stock) params.set('stock', stock)
      if (debouncedSearch) params.set('q', debouncedSearch)

      const res = await fetch(`/api/admin/products?${params}`)
      const json = await res.json()
      if (json.success) {
        setProducts(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      } else {
        toast.error(json.error ?? 'Failed to load products')
      }
    } catch {
      toast.error('Failed to load products')
    } finally {
      setIsLoading(false)
    }
  }, [page, status, categoryId, stock, debouncedSearch])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleDuplicate = async (product: ProductRow) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`)
      const json = await res.json()
      if (!json.success) {
        toast.error('Failed to fetch product details')
        return
      }
      const original = json.data
      const payload = {
        name: `${original.name} (Copy)`,
        slug: `${original.slug}-copy-${Date.now()}`,
        description: original.description,
        categoryId: original.categoryId,
        tags: original.tags,
        status: 'DRAFT',
        soldAsPair: original.soldAsPair,
        personalizationEnabled: original.personalizationEnabled,
        personalizationLabel: original.personalizationLabel,
        giftWrappingEligible: original.giftWrappingEligible,
        occasions: original.occasions,
        metaTitle: original.metaTitle,
        metaDescription: original.metaDescription,
        variants: original.variants.map((v: { color: string | null; size: string | null; material: string | null; sku: string; price: number; salePrice: number | null; saleStart: string | null; saleEnd: string | null; stock: number }) => ({
          color: v.color,
          size: v.size,
          material: v.material,
          sku: `${v.sku}-COPY`,
          price: v.price,
          salePrice: v.salePrice,
          saleStart: v.saleStart,
          saleEnd: v.saleEnd,
          stock: v.stock,
        })),
        images: original.images.map((img: { url: string; publicId: string }, i: number) => ({
          url: img.url,
          publicId: img.publicId,
          order: i,
        })),
        relatedProductIds: [],
      }
      const createRes = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const createJson = await createRes.json()
      if (createJson.success) {
        toast.success('Product duplicated')
        fetchProducts()
      } else {
        toast.error(createJson.error ?? 'Failed to duplicate product')
      }
    } catch {
      toast.error('Failed to duplicate product')
    }
  }

  const handleArchive = async (product: ProductRow) => {
    if (!confirm(`Archive "${product.name}"?`)) return
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        toast.success('Product archived')
        fetchProducts()
      } else {
        toast.error(json.error ?? 'Failed to archive product')
      }
    } catch {
      toast.error('Failed to archive product')
    }
  }

  const columns = [
    {
      key: 'image',
      header: '',
      className: 'w-12',
      render: (row: ProductRow) => (
        row.image
          ? <img src={row.image} alt={row.name} className="w-10 h-10 rounded object-cover" />
          : <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-muted-foreground text-xs">N/A</div>
      ),
    },
    {
      key: 'name',
      header: 'Product',
      render: (row: ProductRow) => (
        <button
          onClick={() => router.push(`/admin/products/${row.id}/edit`)}
          className="text-sm font-medium text-foreground hover:text-brand transition-colors text-left"
        >
          {row.name}
        </button>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'text-sm text-muted-foreground',
    },
    {
      key: 'variantCount',
      header: 'Variants',
      className: 'text-sm text-center',
    },
    {
      key: 'minPrice',
      header: 'Min Price',
      className: 'text-sm font-accent font-semibold',
      render: (row: ProductRow) => formatPrice(row.minPrice),
    },
    {
      key: 'totalStock',
      header: 'Stock',
      className: 'text-sm font-medium',
      render: (row: ProductRow) => (
        <span className={cn('font-medium', getStockColor(row.totalStock))}>
          {row.totalStock}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ProductRow) => getStatusBadge(row.status),
    },
    {
      key: 'salesCount',
      header: 'Sales',
      className: 'text-sm text-muted-foreground',
    },
    {
      key: 'actions',
      header: '',
      render: (row: ProductRow) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => { e.stopPropagation(); router.push(`/admin/products/${row.id}/edit`) }}
            title="Edit"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => { e.stopPropagation(); handleDuplicate(row) }}
            title="Duplicate"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          {row.status !== 'ARCHIVED' && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={(e) => { e.stopPropagation(); handleArchive(row) }}
              title="Archive"
            >
              <Archive className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your product catalog</p>
        </div>
        <Button onClick={() => router.push('/admin/products/new')}>
          <Plus className="h-4 w-4 mr-1" /> New Product
        </Button>
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={products as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No products found"
        onSearch={setSearch}
        searchPlaceholder="Search products..."
        pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
        onPageChange={setPage}
        rowKey={(row: Record<string, unknown>) => (row as unknown as ProductRow).id}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {STATUS_TABS.map((tab) => (
                <Button
                  key={tab.value}
                  variant={status === tab.value ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs h-8"
                  onClick={() => setStatus(tab.value)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger className="w-36 h-8 text-xs">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={stock} onValueChange={setStock}>
              <SelectTrigger className="w-36 h-8 text-xs">
                <SelectValue placeholder="Stock" />
              </SelectTrigger>
              <SelectContent>
                {STOCK_FILTERS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />
    </div>
  )
}
