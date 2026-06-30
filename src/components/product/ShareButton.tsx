'use client'

import { Share2, MessageCircle, Link } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface ShareButtonProps {
  productName: string
  productSlug: string
}

export default function ShareButton({ productName, productSlug }: ShareButtonProps) {
  const url = `${window.location.origin}/products/${productSlug}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Check out ${productName} at Alaree Amour! ${url}`)}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied!')
    } catch {
      toast.error('Failed to copy link')
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="mr-1.5 h-4 w-4" />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-44 p-2" align="start">
        <div className="flex flex-col gap-1">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-green-500" />
            WhatsApp
          </a>
          <button
            onClick={copyLink}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Link className="h-4 w-4 text-brand" />
            Copy Link
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
