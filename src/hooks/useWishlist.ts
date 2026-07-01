'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'

export function useWishlist() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const { data: items = [] } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const res = await fetch('/api/wishlist')
      if (!res.ok) throw new Error('Failed to fetch wishlist')
      const json = await res.json()
      return (json.data ?? json.items ?? json) as { productId: string }[]
    },
    enabled: !!session?.user,
  })

  const isInWishlist = (productId: string) => items.some((i) => i.productId === productId)

  const toggle = useMutation({
    mutationFn: async (productId: string) => {
      const isIn = isInWishlist(productId)
      const res = await fetch('/api/wishlist', {
        method: isIn ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      })
      if (!res.ok) throw new Error('Failed to toggle wishlist')
      return { isIn, data: await res.json() }
    },
    onSuccess: (result) => {
      toast.success(result.isIn ? 'Removed from wishlist' : 'Added to wishlist ❤️')
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  return {
    items,
    toggle: toggle.mutate,
    isInWishlist,
    isLoading: false,
  }
}
