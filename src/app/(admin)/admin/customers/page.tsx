'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Download, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import DataTable from '@/components/admin/DataTable'
import { formatPrice, formatDate, getInitials, getAvatarColor } from '@/lib/utils'
import { toast } from 'sonner'

interface CustomerRow {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  isActive: boolean
  orderCount: number
  totalSpent: number
  lastOrderDate: string | null
  autoTag: string | null
  createdAt: string
}

const TAG_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'VIP', label: 'VIP' },
  { value: 'AT_RISK', label: 'At Risk' },
  { value: 'NEW', label: 'New' },
]

function getTagBadge(tag: string | null) {
  switch (tag) {
    case 'VIP':
      return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">VIP</Badge>
    case 'AT_RISK':
      return <Badge variant="outline" className="text-red-600 dark:text-red-400 border-red-300">At Risk</Badge>
    case 'NEW':
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">New</Badge>
    default:
      return null
  }
}

export default function AdminCustomersPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('ALL')

  useEffect(() => { setPage(1) }, [search, tag])

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (search) params.set('q', search)
      if (tag !== 'ALL') params.set('tag', tag)

      const res = await fetch(`/api/admin/customers?${params}`)
      const json = await res.json()
      if (json.success) {
        setCustomers(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      }
    } catch {
      toast.error('Failed to load customers')
    } finally {
      setIsLoading(false)
    }
  }, [page, search, tag])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const exportCsv = () => {
    const headers = ['Name', 'Email', 'Phone', 'Orders', 'Total Spent', 'Tag', 'Last Order', 'Joined']
    const rows = customers.map((c) => [
      c.name,
      c.email,
      c.phone ?? '',
      c.orderCount.toString(),
      c.totalSpent.toFixed(2),
      c.autoTag ?? '',
      c.lastOrderDate ? new Date(c.lastOrderDate).toISOString().split('T')[0] : '',
      new Date(c.createdAt).toISOString().split('T')[0],
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'customers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      render: (row: CustomerRow) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.image ?? undefined} alt={row.name} />
            <AvatarFallback className="text-xs" style={{ backgroundColor: getAvatarColor(row.name) }}>
              {getInitials(row.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{row.name}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'orderCount',
      header: 'Orders',
      className: 'text-sm text-center',
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      className: 'text-sm font-accent font-semibold',
      render: (row: CustomerRow) => formatPrice(row.totalSpent),
    },
    {
      key: 'autoTag',
      header: 'Tag',
      render: (row: CustomerRow) => getTagBadge(row.autoTag),
    },
    {
      key: 'lastOrderDate',
      header: 'Last Order',
      className: 'text-sm text-muted-foreground',
      render: (row: CustomerRow) =>
        row.lastOrderDate ? new Date(row.lastOrderDate).toLocaleDateString() : '—',
    },
    {
      key: 'createdAt',
      header: 'Joined',
      className: 'text-sm text-muted-foreground',
      render: (row: CustomerRow) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      header: '',
      render: (row: CustomerRow) => (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={(e) => { e.stopPropagation(); router.push(`/admin/customers/${row.id}`) }}
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-sm text-muted-foreground">View and manage your customers</p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={customers as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No customers found"
        onSearch={setSearch}
        searchPlaceholder="Search customers..."
        pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
        onPageChange={setPage}
        rowKey={(row: Record<string, unknown>) => (row as unknown as CustomerRow).id}
        filters={
          <div className="flex gap-1">
            {TAG_TABS.map((tab) => (
              <Button
                key={tab.value}
                variant={tag === tab.value ? 'default' : 'outline'}
                size="sm"
                className="text-xs h-8"
                onClick={() => setTag(tab.value)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        }
      />
    </div>
  )
}
