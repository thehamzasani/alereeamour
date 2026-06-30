'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, Star, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import DataTable from '@/components/admin/DataTable'
import { cn, formatRelativeTime, getInitials, getAvatarColor } from '@/lib/utils'
import { toast } from 'sonner'

interface ReviewRow {
  id: string
  productId: string
  productName: string
  productSlug: string
  productImage: string | null
  userId: string
  userName: string
  userImage: string | null
  rating: number
  comment: string
  photos: string[]
  photoCount: number
  status: string
  replyText: string | null
  repliedAt: string | null
  createdAt: string
}

const STATUS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'FLAGGED', label: 'Flagged' },
]

function getStatusBadge(status: string) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-300">Pending</Badge>
    case 'APPROVED':
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Approved</Badge>
    case 'REJECTED':
      return <Badge variant="destructive">Rejected</Badge>
    case 'FLAGGED':
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">Flagged</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState('ALL')
  const [replyText, setReplyText] = useState<Record<string, string>>({})
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({})

  useEffect(() => { setPage(1) }, [status])

  const fetchReviews = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (status !== 'ALL') params.set('status', status)

      const res = await fetch(`/api/admin/reviews?${params}`)
      const json = await res.json()
      if (json.success) {
        setReviews(json.data)
        setTotalPages(json.meta.totalPages)
        setTotal(json.meta.total)
      }
    } catch {
      toast.error('Failed to load reviews')
    } finally {
      setIsLoading(false)
    }
  }, [page, status])

  useEffect(() => { fetchReviews() }, [fetchReviews])

  const handleAction = async (reviewId: string, action: string, replyTextValue?: string) => {
    setActionLoading((prev) => ({ ...prev, [reviewId]: true }))
    try {
      const body: Record<string, unknown> = { action }
      if (action === 'reply' && replyTextValue) body.replyText = replyTextValue

      const res = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Review ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : action === 'flag' ? 'flagged' : 'replied'}`)
        setReplyText((prev) => ({ ...prev, [reviewId]: '' }))
        fetchReviews()
      } else {
        toast.error(json.error ?? 'Action failed')
      }
    } catch {
      toast.error('Failed to perform action')
    } finally {
      setActionLoading((prev) => ({ ...prev, [reviewId]: false }))
    }
  }

  const pendingCount = total

  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (row: ReviewRow) => (
        <div className="flex items-center gap-2">
          {row.productImage
            ? <img src={row.productImage} alt={row.productName} className="w-10 h-10 rounded object-cover shrink-0" />
            : <div className="w-10 h-10 rounded bg-muted shrink-0" />
          }
          <span className="text-sm font-medium truncate max-w-[150px]">{row.productName}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row: ReviewRow) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarImage src={row.userImage ?? undefined} alt={row.userName} />
            <AvatarFallback className="text-[10px]" style={{ backgroundColor: getAvatarColor(row.userName) }}>
              {getInitials(row.userName)}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm">{row.userName}</span>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (row: ReviewRow) => (
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn('h-3.5 w-3.5', i < row.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')}
            />
          ))}
        </div>
      ),
    },
    {
      key: 'comment',
      header: 'Comment',
      className: 'max-w-[250px]',
      render: (row: ReviewRow) => (
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground truncate">{row.comment}</p>
          {row.replyText && (
            <p className="text-xs text-muted-foreground/60 italic truncate">
              Reply: {row.replyText}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'photoCount',
      header: 'Photos',
      className: 'text-sm text-center',
      render: (row: ReviewRow) => row.photoCount > 0 ? (
        <span className="flex items-center justify-center gap-1 text-muted-foreground">
          <ImageIcon className="h-3.5 w-3.5" />
          {row.photoCount}
        </span>
      ) : '—',
    },
    {
      key: 'createdAt',
      header: 'Date',
      className: 'text-sm text-muted-foreground',
      render: (row: ReviewRow) => formatRelativeTime(row.createdAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: ReviewRow) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      header: '',
      render: (row: ReviewRow) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {row.status !== 'APPROVED' && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30"
              onClick={() => handleAction(row.id, 'approve')}
              disabled={actionLoading[row.id]}
            >
              {actionLoading[row.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Approve'}
            </Button>
          )}
          {row.status !== 'REJECTED' && row.status !== 'FLAGGED' && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleAction(row.id, row.status === 'APPROVED' ? 'flag' : 'reject')}
              disabled={actionLoading[row.id]}
            >
              {row.status === 'APPROVED' ? 'Flag' : 'Reject'}
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Reviews</h1>
        <p className="text-sm text-muted-foreground">Manage customer product reviews</p>
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={reviews as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No reviews found"
        pagination={totalPages > 1 ? { page, totalPages, total } : undefined}
        onPageChange={setPage}
        rowKey={(row: Record<string, unknown>) => (row as unknown as ReviewRow).id}
        filters={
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
                {tab.value === 'PENDING' && pendingCount > 0 && (
                  <Badge className="ml-1.5 bg-amber-500 text-white text-[10px] px-1.5">{pendingCount}</Badge>
                )}
              </Button>
            ))}
          </div>
        }
      />

      {/* Inline reply section - renders below each row */}
      {reviews.map((review) => {
        const showReply = review.status === 'APPROVED' && !review.replyText
        if (!showReply) return null
        return (
          <div key={`reply-${review.id}`} className="px-4 pb-3 border-b">
            <div className="flex gap-2 items-start ml-14">
              <Textarea
                placeholder="Write a reply..."
                className="h-20 text-sm flex-1"
                value={replyText[review.id] ?? ''}
                onChange={(e) => setReplyText((prev) => ({ ...prev, [review.id]: e.target.value }))}
              />
              <Button
                size="sm"
                className="mt-0 shrink-0"
                onClick={() => handleAction(review.id, 'reply', replyText[review.id])}
                disabled={actionLoading[review.id] || !replyText[review.id]?.trim()}
              >
                {actionLoading[review.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Send Reply'}
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}


