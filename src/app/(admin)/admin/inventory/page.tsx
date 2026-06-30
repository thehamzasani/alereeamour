'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import DataTable from '@/components/admin/DataTable'
import InventoryAlert from '@/components/admin/InventoryAlert'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface InventoryItem {
  id: string
  productId: string
  productName: string
  productSlug: string
  productImage: string | null
  color: string | null
  size: string | null
  material: string | null
  sku: string
  price: number
  stock: number
}

function getStockColor(stock: number): string {
  if (stock === 0) return 'text-red-600 dark:text-red-400 font-semibold'
  if (stock <= 5) return 'text-amber-600 dark:text-amber-400 font-semibold'
  if (stock <= 10) return 'text-amber-600 dark:text-amber-400'
  return 'text-green-600 dark:text-green-400'
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [edits, setEdits] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const [csvErrors, setCsvErrors] = useState<string[]>([])
  const [csvPreview, setCsvPreview] = useState<{ variantId: string; sku: string; newStock: number }[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchInventory = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('q', search)
      const res = await fetch(`/api/admin/inventory?${params}`)
      const json = await res.json()
      if (json.success) setItems(json.data)
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setIsLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchInventory()
  }, [fetchInventory])

  const lowStockVariants = items.filter((i) => i.stock > 0 && i.stock <= 5)

  const handleSaveAll = async () => {
    const updates = Object.entries(edits).map(([variantId, newStock]) => ({
      variantId,
      newStock,
    }))
    if (updates.length === 0) {
      toast.error('No changes to save')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Updated ${json.data.updated} variant(s)`)
        setEdits({})
        fetchInventory()
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setCsvErrors([])
    setCsvPreview([])

    try {
      const text = await file.text()
      const lines = text.trim().split('\n')
      const header = lines[0].toLowerCase().trim()
      if (header !== 'sku,newstock') {
        setCsvErrors(['Invalid CSV header. Expected: sku,newStock'])
        return
      }

      const errors: string[] = []
      const validRows: { sku: string; newStock: number }[] = []

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line) continue
        const parts = line.split(',')
        if (parts.length !== 2) {
          errors.push(`Row ${i + 1}: Expected 2 columns, got ${parts.length}`)
          continue
        }
        const [sku, stockStr] = parts.map((p) => p.trim())
        const newStock = parseInt(stockStr)
        if (!sku) {
          errors.push(`Row ${i + 1}: Empty SKU`)
          continue
        }
        if (isNaN(newStock) || newStock < 0 || !Number.isInteger(newStock)) {
          errors.push(`Row ${i + 1}: Invalid stock value "${stockStr}"`)
          continue
        }
        validRows.push({ sku, newStock })
      }

      if (errors.length > 0) {
        setCsvErrors(errors)
      }

      if (validRows.length === 0) {
        return
      }

      // Resolve SKUs to variant IDs
      const skus = validRows.map((r) => r.sku)
      const existingVariants = await fetch(
        `/api/admin/inventory?${new URLSearchParams(skus.map((s) => ['q', s]))}`
      ).then((r) => r.json())

      const variantMap = new Map<string, string>()
      if (existingVariants.success) {
        for (const v of existingVariants.data as InventoryItem[]) {
          variantMap.set(v.sku, v.id)
        }
      }

      const resolved: { variantId: string; sku: string; newStock: number }[] = []
      const resolveErrors: string[] = []
      for (const row of validRows) {
        const variantId = variantMap.get(row.sku)
        if (variantId) {
          resolved.push({ variantId, sku: row.sku, newStock: row.newStock })
        } else {
          resolveErrors.push(`SKU "${row.sku}" not found`)
        }
      }

      if (resolveErrors.length > 0) {
        setCsvErrors((prev) => [...prev, ...resolveErrors])
      }

      if (resolved.length > 0) {
        setCsvPreview(resolved)
      }
    } catch {
      setCsvErrors(['Failed to parse CSV file'])
    }

    e.target.value = ''
  }

  const confirmCsvUpdate = async () => {
    if (csvPreview.length === 0) return
    setSaving(true)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: csvPreview.map((r) => ({ variantId: r.variantId, newStock: r.newStock })),
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Updated ${json.data.updated} variant(s) from CSV`)
        setCsvPreview([])
        setCsvErrors([])
        fetchInventory()
      } else {
        toast.error(json.error ?? 'Failed to save CSV')
      }
    } catch {
      toast.error('Failed to save CSV')
    } finally {
      setSaving(false)
    }
  }

  const variantLabel = (item: InventoryItem) =>
    [item.color, item.size, item.material].filter(Boolean).join(' / ') || 'Default'

  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (row: InventoryItem) => (
        <div className="flex items-center gap-2">
          {row.productImage
            ? <img src={row.productImage} alt={row.productName} className="w-10 h-10 rounded object-cover shrink-0" />
            : <div className="w-10 h-10 rounded bg-muted shrink-0" />
          }
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{row.productName}</p>
            <p className="text-xs text-muted-foreground">{variantLabel(row)}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'sku',
      header: 'SKU',
      className: 'text-sm font-mono text-muted-foreground',
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (row: InventoryItem) => {
        const editValue = edits[row.id] ?? row.stock
        const hasChanged = editValue !== row.stock
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              className={cn('w-20 h-8 text-sm', getStockColor(editValue))}
              value={editValue}
              onChange={(e) => {
                const val = parseInt(e.target.value)
                if (!isNaN(val) && val >= 0) {
                  setEdits((prev) => ({ ...prev, [row.id]: val }))
                }
              }}
            />
            {hasChanged && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setEdits((prev) => { const next = { ...prev }; delete next[row.id]; return next })}
              >
                Reset
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground">Manage product stock levels</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCsvUpload}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-1" /> Import CSV
          </Button>
          <Button onClick={handleSaveAll} disabled={Object.keys(edits).length === 0 || saving}>
            {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
            Save All Changes
          </Button>
        </div>
      </div>

      {/* CSV Errors */}
      {csvErrors.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-3">
          <p className="text-sm font-medium text-red-800 dark:text-red-300 mb-1">CSV Errors:</p>
          <ul className="text-xs text-red-700 dark:text-red-400 space-y-0.5">
            {csvErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* CSV Preview */}
      {csvPreview.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-3">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-2">
            {csvPreview.length} valid row(s) ready to import
          </p>
          <div className="flex gap-2">
            <Button size="sm" onClick={confirmCsvUpdate} disabled={saving}>
              {saving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              Confirm Import
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setCsvPreview([]); setCsvErrors([]) }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      <div className="mb-4">
        <InventoryAlert
          lowStockVariants={lowStockVariants}
          onRestocked={fetchInventory}
        />
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={items as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No inventory items found"
        onSearch={setSearch}
        searchPlaceholder="Search by product or SKU..."
        rowKey={(row: Record<string, unknown>) => (row as unknown as InventoryItem).id}
      />
    </div>
  )
}
