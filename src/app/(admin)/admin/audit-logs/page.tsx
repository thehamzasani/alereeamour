'use client'

import { useState, useCallback, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import DataTable from '@/components/admin/DataTable'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { formatRelativeTime, getInitials, getAvatarColor, truncate } from '@/lib/utils'
import { toast } from 'sonner'

interface AuditLogRow {
  id: string
  adminId: string
  admin: { id: string; name: string; email: string }
  action: string
  targetType: string
  targetId: string
  note: string | null
  createdAt: string
}

function getActionBadge(action: string) {
  const upper = action.toUpperCase()
  if (upper.startsWith('CREATE') || upper.startsWith('COUPON_CREATE') || upper.startsWith('PRODUCT_CREATE')) {
    return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">{action}</Badge>
  }
  if (upper.startsWith('UPDATE') || upper.startsWith('PAGE_UPDATE') || upper.startsWith('COUPON_UPDATE') || upper.startsWith('SETTINGS_UPDATE') || upper.startsWith('SHIPPING_UPDATE') || upper.startsWith('INVENTORY_UPDATE') || upper.startsWith('PRODUCT_UPDATE')) {
    return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">{action}</Badge>
  }
  if (upper.startsWith('DELETE') || upper.startsWith('ARCHIVE') || upper.startsWith('DEACTIVATE') || upper.startsWith('REJECT')) {
    return <Badge variant="destructive">{action}</Badge>
  }
  if (upper.includes('STATUS') || upper.includes('SHIPPED') || upper.includes('DELIVERED') || upper.includes('COLLECTED') || upper.includes('APPROVE') || upper.includes('COMPLETE')) {
    return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{action}</Badge>
  }
  if (upper.includes('REFUND')) {
    return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300">{action}</Badge>
  }
  if (upper.includes('BROADCAST')) {
    return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">{action}</Badge>
  }
  return <Badge variant="outline">{action}</Badge>
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [actionFilter, setActionFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const fetchLogs = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (actionFilter) params.set('action', actionFilter)
      if (dateFrom) params.set('dateFrom', dateFrom)
      if (dateTo) params.set('dateTo', dateTo)

      const res = await fetch(`/api/admin/audit-logs?${params}`)
      const json = await res.json()
      if (json.success) {
        setLogs(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      }
    } catch {
      toast.error('Failed to load audit logs')
    } finally {
      setIsLoading(false)
    }
  }, [page, actionFilter, dateFrom, dateTo])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const columns = [
    {
      key: 'admin',
      header: 'Admin',
      render: (row: AuditLogRow) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={undefined} alt={row.admin.name} />
            <AvatarFallback className="text-[10px]" style={{ backgroundColor: getAvatarColor(row.admin.name) }}>
              {getInitials(row.admin.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{row.admin.name}</p>
            <p className="text-xs text-muted-foreground">{row.admin.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row: AuditLogRow) => getActionBadge(row.action),
    },
    {
      key: 'targetType',
      header: 'Target',
      render: (row: AuditLogRow) => (
        <div>
          <p className="text-sm">{row.targetType}</p>
          <p className="text-xs font-mono text-muted-foreground truncate max-w-[100px]">{truncate(row.targetId, 16)}</p>
        </div>
      ),
    },
    {
      key: 'note',
      header: 'Note',
      className: 'max-w-[250px]',
      render: (row: AuditLogRow) => (
        <p className="text-sm text-muted-foreground truncate">{row.note ?? '—'}</p>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row: AuditLogRow) => (
        <span className="text-sm text-muted-foreground">{formatRelativeTime(row.createdAt)}</span>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Audit Logs</h1>
        <p className="text-sm text-muted-foreground">Track all admin actions across the system</p>
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={logs as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No audit logs found"
        pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
        onPageChange={setPage}
        rowKey={(row: Record<string, unknown>) => (row as unknown as AuditLogRow).id}
        searchPlaceholder="Search by action..."
        onSearch={(q) => { setActionFilter(q); setPage(1) }}
        filters={
          <div className="flex items-center gap-2">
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
      />
    </div>
  )
}
