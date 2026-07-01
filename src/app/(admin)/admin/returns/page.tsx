'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, CheckCircle, XCircle, MessageSquare, ArrowUpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import DataTable from '@/components/admin/DataTable'
import { formatRelativeTime, truncate } from '@/lib/utils'
import { toast } from 'sonner'

interface ReturnRow {
  id: string
  orderId: string
  orderNumber: string
  customerName: string
  customerId: string | null
  orderItemId: string
  productName: string
  productImage: string | null
  reason: string
  status: string
  adminNote: string | null
  createdAt: string
  updatedAt: string
}

interface TopReturnedProduct {
  name: string
  count: number
}

const STATUS_TABS = [
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'COMPLETED', label: 'Completed' },
]

function getStatusBadge(status: string) {
  switch (status) {
    case 'REQUESTED':
      return <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-300">Requested</Badge>
    case 'APPROVED':
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">Approved</Badge>
    case 'REJECTED':
      return <Badge variant="destructive">Rejected</Badge>
    case 'COMPLETED':
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Completed</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<ReturnRow[]>([])
  const [topProducts, setTopProducts] = useState<TopReturnedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('REQUESTED')
  const [noteText, setNoteText] = useState<Record<string, string>>({})
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({})

  useEffect(() => { setPage(1) }, [statusFilter])

  const fetchReturns = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (statusFilter !== 'ALL') params.set('status', statusFilter)

      const res = await fetch(`/api/admin/returns?${params}`)
      const json = await res.json()
      if (json.success) {
        setReturns(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      }
    } catch {
      toast.error('Failed to load return requests')
    } finally {
      setIsLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => { fetchReturns() }, [fetchReturns])

  // Fetch top returned products
  useEffect(() => {
    const fetchTopReturns = async () => {
      try {
        const res = await fetch('/api/admin/returns?status=COMPLETED&page=1&limit=100')
        const json = await res.json()
        if (json.success) {
          const countMap = new Map<string, number>()
          for (const r of json.data as ReturnRow[]) {
            countMap.set(r.productName, (countMap.get(r.productName) ?? 0) + 1)
          }
          const sorted = Array.from(countMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({ name, count }))
          setTopProducts(sorted)
        }
      } catch { /* ignore */ }
    }
    fetchTopReturns()
  }, [])

  const handleAction = async (returnId: string, action: string) => {
    const note = noteText[returnId]?.trim() || undefined
    setActionLoading((prev) => ({ ...prev, [returnId]: true }))
    try {
      const res = await fetch(`/api/admin/returns/${returnId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, note }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Return request ${action}d`)
        setNoteText((prev) => { const next = { ...prev }; delete next[returnId]; return next })
        fetchReturns()
      } else {
        toast.error(json.error ?? 'Action failed')
      }
    } catch {
      toast.error('Failed to perform action')
    } finally {
      setActionLoading((prev) => ({ ...prev, [returnId]: false }))
    }
  }

  const columns = [
    {
      key: 'order',
      header: 'Order',
      render: (row: ReturnRow) => (
        <span className="font-mono text-sm font-medium">{row.orderNumber}</span>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (row: ReturnRow) => (
        <span className="text-sm">{row.customerName}</span>
      ),
    },
    {
      key: 'product',
      header: 'Product',
      render: (row: ReturnRow) => (
        <div className="flex items-center gap-2">
          {row.productImage
            ? <img src={row.productImage} alt={row.productName} className="w-10 h-10 rounded object-cover shrink-0" />
            : <div className="w-10 h-10 rounded bg-muted shrink-0" />
          }
          <span className="text-sm truncate max-w-[150px]">{row.productName}</span>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Reason',
      className: 'max-w-[200px]',
      render: (row: ReturnRow) => (
        <p className="text-sm text-muted-foreground truncate" title={row.reason}>
          {truncate(row.reason, 60)}
        </p>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ReturnRow) => getStatusBadge(row.status),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row: ReturnRow) => (
        <span className="text-sm text-muted-foreground">{formatRelativeTime(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row: ReturnRow) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {row.status === 'REQUESTED' && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30"
                onClick={() => handleAction(row.id, 'approve')}
                disabled={actionLoading[row.id]}
              >
                {actionLoading[row.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5 mr-1" />}
                Approve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                onClick={() => handleAction(row.id, 'reject')}
                disabled={actionLoading[row.id]}
              >
                {actionLoading[row.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3.5 w-3.5 mr-1" />}
                Reject
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => handleAction(row.id, 'requestInfo')}
                disabled={actionLoading[row.id]}
              >
                <MessageSquare className="h-3.5 w-3.5 mr-1" />
                Info
              </Button>
            </>
          )}
          {row.status === 'APPROVED' && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30"
              onClick={() => handleAction(row.id, 'complete')}
              disabled={actionLoading[row.id]}
            >
              {actionLoading[row.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : <ArrowUpCircle className="h-3.5 w-3.5 mr-1" />}
              Mark Completed
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Return Requests</h1>
        <p className="text-sm text-muted-foreground">Manage customer return and refund requests</p>
      </div>

      {/* Top Returned Products */}
      {topProducts.length > 0 && (
        <div className="mb-6 bg-card border rounded-lg p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">Most Returned Products</h3>
          <div className="flex flex-wrap gap-3">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">#{i + 1}</span>
                <span className="font-medium">{p.name}</span>
                <Badge variant="secondary" className="text-xs">{p.count} return{p.count !== 1 ? 's' : ''}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Tabs + Note area */}
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.value}
            variant={statusFilter === tab.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={returns as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No return requests found"
        pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
        onPageChange={setPage}
        rowKey={(row: Record<string, unknown>) => (row as unknown as ReturnRow).id}
      />

      {/* Inline note section */}
      {returns.map((ret) => (
        <div key={`note-${ret.id}`} className="px-4 pb-3 border-b">
          <div className="flex gap-2 items-start ml-0">
            <Textarea
              placeholder={ret.adminNote ? `Previous note: ${ret.adminNote}` : 'Add a note (optional)...'}
              className="h-16 text-sm flex-1"
              value={noteText[ret.id] ?? ''}
              onChange={(e) => setNoteText((prev) => ({ ...prev, [ret.id]: e.target.value }))}
            />
            {noteText[ret.id]?.trim() && (
              <Button
                size="sm"
                variant="outline"
                className="mt-0 shrink-0"
                onClick={() => handleAction(ret.id, statusFilter === 'REQUESTED' ? 'requestInfo' : 'approve')}
                disabled={actionLoading[ret.id]}
              >
                {actionLoading[ret.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Save Note'}
              </Button>
            )}
          </div>
        </div>
      ))}

      {/* Important note about completed returns */}
      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4">
        <p className="text-sm text-amber-800 dark:text-amber-300">
          <strong>Note:</strong> Marking a return as &quot;Completed&quot; restores the item&apos;s stock but does not refund the order. Go to the order page to record the refund once payment has been returned to the customer.
        </p>
      </div>
    </div>
  )
}
