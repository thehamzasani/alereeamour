'use client'

import { useRouter } from 'next/navigation'
import ProductForm, { type ProductFormValues } from '@/components/admin/ProductForm'
import { toast } from 'sonner'

export default function NewProductPage() {
  const router = useRouter()

  const handleSubmit = async (data: ProductFormValues) => {
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Product created successfully')
        router.push('/admin/products')
        router.refresh()
      } else {
        toast.error(json.error ?? 'Failed to create product')
      }
    } catch {
      toast.error('Failed to create product')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">New Product</h1>
        <p className="text-sm text-muted-foreground">Add a new product to your catalog</p>
      </div>
      <ProductForm onSubmit={handleSubmit} mode="create" />
    </div>
  )
}
