'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'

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

  const toggle = useMutation({
    mutationFn: async (productId: string) => {
      const isIn = items.some((i) => i.productId === productId)
      const res = await fetch('/api/wishlist', {
        method: isIn ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      })
      if (!res.ok) throw new Error('Failed to toggle wishlist')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  const isInWishlist = (productId: string) => items.some((i) => i.productId === productId)

  return {
    items,
    toggle: toggle.mutate,
    isInWishlist,
    isLoading: false,
  }
}
