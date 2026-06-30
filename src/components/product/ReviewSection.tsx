'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Star, Camera, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import ReviewCard from '@/components/product/ReviewCard'
import EmptyState from '@/components/shared/EmptyState'
import type { ReviewWithAuthor } from '@/types'

interface ReviewSectionProps {
  productId: string
  avgRating: number
  reviewCount: number
  canReview: boolean
}

interface RatingDistribution {
  stars: number
  count: number
}

export default function ReviewSection({ productId, avgRating, reviewCount, canReview }: ReviewSectionProps) {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [distribution, setDistribution] = useState<RatingDistribution[]>([])
  const [reviews, setReviews] = useState<ReviewWithAuthor[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useState(() => {
    fetch(`/api/products/${productId}/reviews`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setReviews(json.data.reviews)
          setDistribution(json.data.distribution)
          setHasMore(json.data.reviews.length >= 10)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  })

  const loadMore = async () => {
    const nextPage = page + 1
    const res = await fetch(`/api/products/${productId}/reviews?page=${nextPage}&limit=10`)
    const json = await res.json()
    if (json.success) {
      setReviews((prev) => [...prev, ...json.data.reviews])
      setPage(nextPage)
      setHasMore(json.data.reviews.length >= 10)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || photos.length >= 3) return

    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', 'ml_default')

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.secure_url) {
        setPhotos((prev) => [...prev, data.secure_url])
      }
    } catch {
      toast.error('Failed to upload photo')
    }
  }

  const handleSubmit = async () => {
    if (rating === 0 || comment.length < 10) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, photos }),
      })
      const json = await res.json()
      if (json.success) {
        const msg = json.data.status === 'APPROVED' ? 'Review published!' : 'Review submitted — pending approval'
        toast.success(msg)
        setOpen(false)
        setRating(0)
        setComment('')
        setPhotos([])
      } else {
        toast.error(json.error ?? 'Failed to submit review')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const totalRatings = distribution.reduce((sum, d) => sum + d.count, 0)

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="font-display text-4xl font-bold text-foreground">{avgRating.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">{reviewCount} reviews</p>
          </div>
          <div className="space-y-1">
            {distribution.map((d) => (
              <div key={d.stars} className="flex items-center gap-2">
                <span className="w-8 text-xs text-muted-foreground">{d.stars}★</span>
                <Progress
                  value={totalRatings > 0 ? (d.count / totalRatings) * 100 : 0}
                  className="h-2 w-24"
                />
                <span className="w-6 text-xs text-muted-foreground">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="shrink-0">
          {canReview ? (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>Write a Review</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Write a Review</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Rating</p>
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const starVal = i + 1
                        const filled = starVal <= (hoverRating || rating)
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setRating(starVal)}
                            onMouseEnter={() => setHoverRating(starVal)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star className={cn('h-6 w-6', filled ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Review</p>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience with this product..."
                      rows={4}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">{comment.length}/500 characters</p>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Photos (max 3)</p>
                    <div className="flex flex-wrap gap-2">
                      {photos.map((photo, idx) => (
                        <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-md bg-muted">
                          <img src={photo} alt="" className="h-full w-full object-cover" />
                          <button
                            onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute -right-1 -top-1 rounded-full bg-destructive p-0.5 text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                      {photos.length < 3 && (
                        <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-border bg-muted hover:bg-accent transition-colors">
                          <Camera className="h-5 w-5 text-muted-foreground" />
                          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                        </label>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={handleSubmit}
                    disabled={rating === 0 || comment.length < 10 || submitting}
                    className="w-full"
                  >
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Review
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          ) : (
            <p className="text-sm text-muted-foreground">
              {session?.user
                ? 'Purchase this product to leave a review'
                : 'Sign in to leave a review'}
            </p>
          )}
        </div>
      </div>

      {/* Review List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Be the first to review this product!"
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          {hasMore && (
            <div className="text-center">
              <Button variant="outline" onClick={loadMore}>Load More Reviews</Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
