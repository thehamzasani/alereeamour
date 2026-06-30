'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog'
import { formatDate, getInitials, cn } from '@/lib/utils'
import type { ReviewWithAuthor } from '@/types'

interface ReviewCardProps {
  review: ReviewWithAuthor
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  return (
    <>
      <div className="rounded-lg border bg-card p-4">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={review.user.image ?? undefined} />
              <AvatarFallback className="text-xs">{getInitials(review.user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-foreground">
                {review.user.name.split(' ')[0]}
              </p>
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn('h-3 w-3', i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')}
                    />
                  ))}
                </div>
                <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  Verified Buyer
                </span>
              </div>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
        </div>

        <p className="text-sm text-foreground leading-relaxed">{review.comment}</p>

        {review.photos.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {review.photos.slice(0, 3).map((photo, idx) => (
              <button
                key={idx}
                onClick={() => setLightboxUrl(photo)}
                className="relative h-16 w-16 overflow-hidden rounded-md bg-muted hover:opacity-80 transition-opacity"
              >
                <Image
                  src={photo}
                  alt={`Review photo ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
            {review.photos.length > 3 && (
              <button
                onClick={() => setLightboxUrl(review.photos[3])}
                className="flex h-16 w-16 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground"
              >
                +{review.photos.length - 3}
              </button>
            )}
          </div>
        )}

        {review.replyText && (
          <div className="mt-3 rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-foreground">Shop Response</p>
            <p className="mt-1 text-sm text-muted-foreground">{review.replyText}</p>
          </div>
        )}
      </div>

      <Dialog open={!!lightboxUrl} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="max-w-xl border-none bg-black/95 p-0">
          <DialogClose className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors">
            <X className="h-5 w-5" />
          </DialogClose>
          {lightboxUrl && (
            <div className="relative flex h-[60vh] items-center justify-center">
              <Image
                src={lightboxUrl}
                alt="Review photo"
                fill
                className="object-contain p-4"
                sizes="60vw"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
