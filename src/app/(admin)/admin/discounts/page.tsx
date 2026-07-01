'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Loader2, Percent, DollarSign, Truck, Pencil, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import DataTable from '@/components/admin/DataTable'
import { formatPrice, formatDate } from '@/lib/utils'
import { toast } from 'sonner'

interface CouponRow {
  id: string
  code: string
  type: string
  value: number
  minOrderAmount: number | null
  perUserLimit: number | null
  totalLimit: number | null
  usageCount: number
  uniqueUserCount: number
  expiresAt: string | null
  isActive: boolean
  scope: string | null
  createdAt: string
}

interface ProductRow {
  id: string
  name: string
  slug: string
  image: string | null
  totalStock: number
  variants: { id: string; sku: string; price: number; salePrice: number | null; saleStart: string | null; saleEnd: string | null; stock: number }[]
}

function getTypeBadge(type: string) {
  switch (type) {
    case 'PERCENTAGE':
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"><Percent className="h-3 w-3 mr-0.5" /> Percentage</Badge>
    case 'FIXED':
      return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300"><DollarSign className="h-3 w-3 mr-0.5" /> Fixed</Badge>
    case 'FREE_SHIPPING':
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"><Truck className="h-3 w-3 mr-0.5" /> Free Shipping</Badge>
    default:
      return <Badge variant="outline">{type}</Badge>
  }
}

function getValueDisplay(row: CouponRow): string {
  if (row.type === 'PERCENTAGE') return `${row.value}%`
  if (row.type === 'FREE_SHIPPING') return 'Free Shipping'
  return formatPrice(row.value)
}

export default function AdminDiscountsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([])
  const [products, setProducts] = useState<ProductRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editCoupon, setEditCoupon] = useState<CouponRow | null>(null)
  const [saving, setSaving] = useState(false)

  const [formCode, setFormCode] = useState('')
  const [formType, setFormType] = useState('PERCENTAGE')
  const [formValue, setFormValue] = useState('')
  const [formMinOrder, setFormMinOrder] = useState('')
  const [formPerUser, setFormPerUser] = useState('')
  const [formTotalLimit, setFormTotalLimit] = useState('')
  const [formExpires, setFormExpires] = useState('')
  const [formScope, setFormScope] = useState('')

  const fetchCoupons = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      const res = await fetch(`/api/admin/discounts?${params}`)
      const json = await res.json()
      if (json.success) {
        setCoupons(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      }
    } catch {
      toast.error('Failed to load discounts')
    } finally {
      setIsLoading(false)
    }
  }, [page])

  useEffect(() => { fetchCoupons() }, [fetchCoupons])

  // Fetch products for flash sale section
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/admin/products?status=ALL&page=1&limit=100')
        const json = await res.json()
        if (json.success) {
          setProducts(json.data)
        }
      } catch { /* ignore */ }
    }
    fetchProducts()
  }, [])

  const resetForm = () => {
    setFormCode('')
    setFormType('PERCENTAGE')
    setFormValue('')
    setFormMinOrder('')
    setFormPerUser('')
    setFormTotalLimit('')
    setFormExpires('')
    setFormScope('')
  }

  const handleCreate = async () => {
    if (!formCode.trim() || !formValue) {
      toast.error('Code and value are required')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        code: formCode.trim(),
        type: formType,
        value: parseFloat(formValue),
      }
      if (formMinOrder) body.minOrderAmount = parseFloat(formMinOrder)
      if (formPerUser) body.perUserLimit = parseInt(formPerUser)
      if (formTotalLimit) body.totalLimit = parseInt(formTotalLimit)
      if (formExpires) body.expiresAt = new Date(formExpires).toISOString()
      if (formScope) body.scope = formScope

      const res = await fetch('/api/admin/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Coupon created')
        setCreateOpen(false)
        resetForm()
        fetchCoupons()
      } else {
        toast.error(json.error ?? 'Failed to create coupon')
      }
    } catch {
      toast.error('Failed to create coupon')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async () => {
    if (!editCoupon) return
    setSaving(true)
    try {
      const body: Record<string, unknown> = {}
      if (formCode.trim() && formCode.trim() !== editCoupon.code) body.code = formCode.trim()
      if (formType !== editCoupon.type) body.type = formType
      if (formValue && parseFloat(formValue) !== editCoupon.value) body.value = parseFloat(formValue)
      if (formMinOrder !== String(editCoupon.minOrderAmount ?? '')) body.minOrderAmount = formMinOrder ? parseFloat(formMinOrder) : null
      if (formPerUser !== String(editCoupon.perUserLimit ?? '')) body.perUserLimit = formPerUser ? parseInt(formPerUser) : null
      if (formTotalLimit !== String(editCoupon.totalLimit ?? '')) body.totalLimit = formTotalLimit ? parseInt(formTotalLimit) : null
      if (formExpires !== (editCoupon.expiresAt ? editCoupon.expiresAt.slice(0, 16) : '')) {
        body.expiresAt = formExpires ? new Date(formExpires).toISOString() : null
      }
      if (formScope !== (editCoupon.scope ?? '')) body.scope = formScope || null

      if (Object.keys(body).length === 0) {
        toast.error('No changes made')
        setSaving(false)
        return
      }

      const res = await fetch(`/api/admin/discounts/${editCoupon.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Coupon updated')
        setEditOpen(false)
        fetchCoupons()
      } else {
        toast.error(json.error ?? 'Failed to update coupon')
      }
    } catch {
      toast.error('Failed to update coupon')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (coupon: CouponRow) => {
    try {
      const res = await fetch(`/api/admin/discounts/${coupon.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Coupon ${coupon.isActive ? 'deactivated' : 'activated'}`)
        fetchCoupons()
      } else {
        toast.error(json.error ?? 'Failed to toggle')
      }
    } catch {
      toast.error('Failed to toggle coupon')
    }
  }

  const handleDeactivate = async (coupon: CouponRow) => {
    if (!confirm(`Deactivate coupon "${coupon.code}"?`)) return
    try {
      const res = await fetch(`/api/admin/discounts/${coupon.id}`, {
        method: 'DELETE',
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Coupon deactivated')
        fetchCoupons()
      } else {
        toast.error(json.error ?? 'Failed to deactivate')
      }
    } catch {
      toast.error('Failed to deactivate coupon')
    }
  }

  const openEdit = (coupon: CouponRow) => {
    setEditCoupon(coupon)
    setFormCode(coupon.code)
    setFormType(coupon.type)
    setFormValue(String(coupon.value))
    setFormMinOrder(String(coupon.minOrderAmount ?? ''))
    setFormPerUser(String(coupon.perUserLimit ?? ''))
    setFormTotalLimit(String(coupon.totalLimit ?? ''))
    setFormExpires(coupon.expiresAt ? coupon.expiresAt.slice(0, 16) : '')
    setFormScope(coupon.scope ?? '')
    setEditOpen(true)
  }

  // Flash sale editing state
  const [flashEdits, setFlashEdits] = useState<Record<string, { salePrice: string; saleStart: string; saleEnd: string }>>({})
  const [flashSaving, setFlashSaving] = useState<Record<string, boolean>>({})

  const handleFlashSave = async (product: ProductRow) => {
    const edit = flashEdits[product.id]
    if (!edit) return
    setFlashSaving((prev) => ({ ...prev, [product.id]: true }))
    try {
      const variants = product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        price: 0,
        salePrice: edit.salePrice ? parseFloat(edit.salePrice) : null,
        saleStart: edit.saleStart || null,
        saleEnd: edit.saleEnd || null,
        stock: 0,
      }))

      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variants }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Flash sale updated for "${product.name}"`)
        setFlashEdits((prev) => { const next = { ...prev }; delete next[product.id]; return next })
      } else {
        toast.error(json.error ?? 'Failed to update flash sale')
      }
    } catch {
      toast.error('Failed to save flash sale')
    } finally {
      setFlashSaving((prev) => ({ ...prev, [product.id]: false }))
    }
  }

  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (row: CouponRow) => (
        <span className="font-mono font-medium text-sm">{row.code}</span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: CouponRow) => getTypeBadge(row.type),
    },
    {
      key: 'value',
      header: 'Value',
      render: (row: CouponRow) => (
        <span className="font-accent font-semibold">{getValueDisplay(row)}</span>
      ),
    },
    {
      key: 'minOrderAmount',
      header: 'Min Order',
      render: (row: CouponRow) =>
        row.minOrderAmount ? (
          <span className="text-sm text-muted-foreground">{formatPrice(row.minOrderAmount)}</span>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        ),
    },
    {
      key: 'usage',
      header: 'Usage',
      render: (row: CouponRow) => {
        const limitDisplay = row.totalLimit ? String(row.totalLimit) : '∞'
        return (
          <span className="text-sm">
            <span className="font-medium">{row.usageCount}</span>
            <span className="text-muted-foreground">/{limitDisplay}</span>
          </span>
        )
      },
    },
    {
      key: 'expiresAt',
      header: 'Expiry',
      render: (row: CouponRow) => {
        if (!row.expiresAt) return <span className="text-sm text-muted-foreground">—</span>
        const isExpired = new Date(row.expiresAt) < new Date()
        return (
          <span className={`text-sm ${isExpired ? 'text-red-600 dark:text-red-400 font-medium' : 'text-muted-foreground'}`}>
            {formatDate(row.expiresAt)}
            {isExpired && ' (Expired)'}
          </span>
        )
      },
    },
    {
      key: 'isActive',
      header: 'Active',
      render: (row: CouponRow) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Switch
            checked={row.isActive}
            onCheckedChange={() => handleToggleActive(row)}
          />
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row: CouponRow) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(row)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          {row.isActive && (
            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700" onClick={() => handleDeactivate(row)}>
              <XCircle className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  const couponForm = (
    <>
      <div className="grid gap-3">
        <div>
          <Label>Code</Label>
          <Input
            value={formCode}
            onChange={(e) => setFormCode(e.target.value.toUpperCase())}
            placeholder="WELCOME10"
            className="font-mono"
          />
        </div>
        <div>
          <Label>Type</Label>
          <Select value={formType} onValueChange={setFormType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PERCENTAGE">Percentage</SelectItem>
              <SelectItem value="FIXED">Fixed Amount</SelectItem>
              <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Value {formType === 'PERCENTAGE' ? '(%)' : formType === 'FIXED' ? '(PKR)' : ''}</Label>
          <Input
            type="number"
            min={0}
            step="any"
            value={formValue}
            onChange={(e) => setFormValue(e.target.value)}
            placeholder={formType === 'PERCENTAGE' ? '10' : formType === 'FIXED' ? '200' : '0'}
          />
        </div>
        <div>
          <Label>Min Order Amount (PKR)</Label>
          <Input
            type="number"
            min={0}
            step="any"
            value={formMinOrder}
            onChange={(e) => setFormMinOrder(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div>
          <Label>Per User Limit</Label>
          <Input
            type="number"
            min={1}
            step={1}
            value={formPerUser}
            onChange={(e) => setFormPerUser(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div>
          <Label>Total Usage Limit</Label>
          <Input
            type="number"
            min={1}
            step={1}
            value={formTotalLimit}
            onChange={(e) => setFormTotalLimit(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div>
          <Label>Expires At</Label>
          <Input
            type="datetime-local"
            value={formExpires}
            onChange={(e) => setFormExpires(e.target.value)}
          />
        </div>
        <div>
          <Label>Scope (optional)</Label>
          <Input
            value={formScope}
            onChange={(e) => setFormScope(e.target.value)}
            placeholder="e.g. VALENTINES"
          />
        </div>
      </div>
    </>
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Discounts</h1>
        <p className="text-sm text-muted-foreground">Manage coupons and flash sales</p>
      </div>

      {/* Coupons Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-foreground">Coupons</h2>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" /> Create Coupon
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Coupon</DialogTitle>
              </DialogHeader>
              {couponForm}
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                  Create
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <DataTable
          columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
          rows={coupons as unknown as Record<string, unknown>[]}
          isLoading={isLoading}
          emptyMessage="No coupons created yet"
          pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
          onPageChange={setPage}
          rowKey={(row: Record<string, unknown>) => (row as unknown as CouponRow).id}
        />
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Coupon: {editCoupon?.code}</DialogTitle>
          </DialogHeader>
          {couponForm}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Flash Sale Section */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-4">Flash Sales</h2>
        <p className="text-sm text-muted-foreground mb-4">Set sale prices and schedules for products</p>
        <div className="rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">Product</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">Regular Price</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">Sale Price</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">Start</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">End</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2">Stock</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      No products found
                    </td>
                  </tr>
                )}
                {products.map((product) => {
                  const edit = flashEdits[product.id]
                  const regPrice = product.variants.length > 0
                    ? Math.min(...product.variants.map((v) => v.price))
                    : 0
                  return (
                    <tr key={product.id} className="border-t border-border">
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          {product.image
                            ? <img src={product.image} alt={product.name} className="w-8 h-8 rounded object-cover shrink-0" />
                            : <div className="w-8 h-8 rounded bg-muted shrink-0" />
                          }
                          <span className="text-sm font-medium truncate max-w-[180px]">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-sm font-accent">{`From ${formatPrice(regPrice)}`}</td>
                      <td className="px-4 py-2">
                        <Input
                          type="number"
                          min={0}
                          step="any"
                          className="w-24 h-8 text-sm"
                          placeholder="—"
                          value={edit?.salePrice ?? ''}
                          onChange={(e) =>
                            setFlashEdits((prev) => ({
                              ...prev,
                              [product.id]: { ...prev[product.id] ?? { salePrice: '', saleStart: '', saleEnd: '' }, salePrice: e.target.value },
                            }))
                          }
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="datetime-local"
                          className="w-40 h-8 text-xs"
                          value={edit?.saleStart ?? ''}
                          onChange={(e) =>
                            setFlashEdits((prev) => ({
                              ...prev,
                              [product.id]: { ...prev[product.id] ?? { salePrice: '', saleStart: '', saleEnd: '' }, saleStart: e.target.value },
                            }))
                          }
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input
                          type="datetime-local"
                          className="w-40 h-8 text-xs"
                          value={edit?.saleEnd ?? ''}
                          onChange={(e) =>
                            setFlashEdits((prev) => ({
                              ...prev,
                              [product.id]: { ...prev[product.id] ?? { salePrice: '', saleStart: '', saleEnd: '' }, saleEnd: e.target.value },
                            }))
                          }
                        />
                      </td>
                      <td className="px-4 py-2 text-sm">{product.totalStock}</td>
                      <td className="px-4 py-2 text-right">
                        {edit && (edit.salePrice || edit.saleStart || edit.saleEnd) && (
                          <Button
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => handleFlashSave(product)}
                            disabled={flashSaving[product.id]}
                          >
                            {flashSaving[product.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
