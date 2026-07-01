'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import type { CartItemWithProduct } from '@/types'

export function useCart() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const res = await fetch('/api/cart')
      if (!res.ok) throw new Error('Failed to fetch cart')
      return res.json() as Promise<{ items: CartItemWithProduct[]; subtotal: number; count: number }>
    },
    enabled: !!session?.user,
  })

  const addItem = useMutation({
    mutationFn: async (item: {
      productId: string
      variantId: string
      quantity?: number
      personalizationText?: string
      giftWrap?: boolean
    }) => {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })
      if (!res.ok) throw new Error('Failed to add item')
      return res.json()
    },
    onSuccess: () => {
      toast.success('Added to cart! 🛍')
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const removeItem = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/cart/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to remove item')
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      const previous = queryClient.getQueryData<{ items: CartItemWithProduct[]; subtotal: number; count: number }>(['cart'])
      if (previous) {
        queryClient.setQueryData(['cart'], {
          ...previous,
          items: previous.items.filter((i) => i.id !== id),
          count: previous.count - 1,
        })
      }
      return { previous }
    },
    onSuccess: () => {
      toast.success('Item removed from cart')
    },
    onError: (_err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(['cart'], context.previous)
      toast.error('Failed to remove item')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const updateQty = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const res = await fetch(`/api/cart/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      })
      if (!res.ok) throw new Error('Failed to update quantity')
      return res.json()
    },
    onMutate: async ({ id, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      const previous = queryClient.getQueryData<{ items: CartItemWithProduct[]; subtotal: number; count: number }>(['cart'])
      if (previous) {
        queryClient.setQueryData(['cart'], {
          ...previous,
          items: previous.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        })
      }
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['cart'], context.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const clearCart = async () => {
    // Not implemented server-side yet — placeholder for future
  }

  return {
    items: data?.items ?? [],
    subtotal: data?.subtotal ?? 0,
    count: data?.count ?? 0,
    addItem: addItem.mutate,
    removeItem: removeItem.mutate,
    updateQty: updateQty.mutate,
    clearCart,
    isLoading,
  }
}
