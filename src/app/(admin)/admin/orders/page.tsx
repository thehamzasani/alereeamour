'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import DataTable from '@/components/admin/DataTable'
import type { Column } from '@/components/admin/DataTable'
import OrderStatusBadge from '@/components/admin/OrderStatusBadge'
import { Download, Eye } from 'lucide-react'

interface OrderRow {
  id: string
  orderNumber: string
  customerName: string
  customerEmail: string | null
  customerId: string | null
  itemCount: number
  total: number
  paymentMethod: string
  status: string
  shippingZone: string
  createdAt: string
}

const TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'COD_PENDING', label: 'COD Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('ALL')
  const [paymentMethod, setPaymentMethod] = useState('ALL')
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [codCount, setCodCount] = useState(0)

  const queryKey = ['admin-orders', page, status, paymentMethod, search, dateFrom, dateTo]

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('page', String(page))
      if (status !== 'ALL') params.set('status', status)
      if (paymentMethod !== 'ALL') params.set('paymentMethod', paymentMethod)
      if (search) params.set('q', search)
      if (dateFrom) params.set('dateFrom', dateFrom)
      if (dateTo) params.set('dateTo', dateTo)
      const res = await fetch(`/api/admin/orders?${params}`)
      const json = await res.json()

      // Fetch COD pending count
      const codRes = await fetch('/api/admin/orders?status=COD_PENDING&page=1')
      const codJson = await codRes.json()
      if (codJson.success) setCodCount(codJson.meta?.total ?? 0)

      return json
    },
  })

  const orders: OrderRow[] = data?.data ?? []
  const pagination = data?.meta

  const exportCSV = useCallback(() => {
    const headers = ['Order Number', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date']
    const rows = orders.map((o) => [
      o.orderNumber,
      o.customerName,
      o.itemCount,
      o.total.toFixed(2),
      o.paymentMethod,
      o.status,
      new Date(o.createdAt).toLocaleDateString(),
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [orders])

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (r) => {
        const row = r as unknown as OrderRow
        return (
          <Link href={`/admin/orders/${row.id}`} className="font-medium text-foreground hover:text-brand transition-colors">
            {row.orderNumber}
          </Link>
        )
      },
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (r) => {
        const row = r as unknown as OrderRow
        return (
          <div>
            <p className="text-sm text-foreground">{row.customerName}</p>
            {row.customerEmail && (
              <p className="text-xs text-muted-foreground">{row.customerEmail}</p>
            )}
          </div>
        )
      },
    },
    { key: 'itemCount', header: 'Items' },
    {
      key: 'total',
      header: 'Total',
      render: (r) => {
        const row = r as unknown as OrderRow
        return <span className="font-accent font-semibold">{formatPrice(row.total)}</span>
      },
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      render: (r) => {
        const row = r as unknown as OrderRow
        return (
          <Badge variant="outline" className="text-xs">
            {row.paymentMethod === 'COD' ? 'COD' : 'PayFast'}
          </Badge>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        const row = r as unknown as OrderRow
        return <OrderStatusBadge status={row.status} />
      },
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (r) => {
        const row = r as unknown as OrderRow
        return (
          <span className="text-sm text-muted-foreground">
            {new Date(row.createdAt).toLocaleDateString()}
          </span>
        )
      },
    },
    {
      key: 'actions',
      header: '',
      render: (r) => {
        const row = r as unknown as OrderRow
        return (
          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
            <Link href={`/admin/orders/${row.id}`}>
              <Eye className="h-4 w-4" />
            </Link>
          </Button>
        )
      },
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground">Manage and track all customer orders</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Button
            key={tab.value}
            variant={status === tab.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setStatus(tab.value); setPage(1) }}
            className={tab.value === 'COD_PENDING' && codCount > 0 && status !== tab.value ? 'border-amber-400 text-amber-600' : ''}
          >
            {tab.label}
            {tab.value === 'COD_PENDING' && codCount > 0 && (
              <Badge className="ml-1.5 bg-amber-500 text-white text-[10px] px-1.5">{codCount}</Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Filters */}
      <DataTable
        columns={columns}
        rows={orders as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No orders found"
        pagination={pagination ? { page: pagination.page, totalPages: pagination.totalPages, total: pagination.total } : undefined}
        onPageChange={setPage}
        rowKey={(row) => (row as unknown as OrderRow).id}
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <Select value={paymentMethod} onValueChange={(v) => { setPaymentMethod(v); setPage(1) }}>
              <SelectTrigger className="h-9 w-[130px]">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payments</SelectItem>
                <SelectItem value="PAYFAST">PayFast</SelectItem>
                <SelectItem value="COD">COD</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1) }}
              className="h-9 w-[140px]"
              placeholder="From"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1) }}
              className="h-9 w-[140px]"
              placeholder="To"
            />
          </div>
        }
        onSearch={(q) => { setSearch(q); setPage(1) }}
        searchPlaceholder="Search orders or customers..."
        bulkActions={
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </Button>
        }
      />
    </div>
  )
}
