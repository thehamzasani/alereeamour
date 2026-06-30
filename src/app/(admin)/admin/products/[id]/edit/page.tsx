'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import ProductForm, { type ProductFormValues } from '@/components/admin/ProductForm'
import { toast } from 'sonner'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<ProductFormValues | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/admin/products/${params.id}`)
        const json = await res.json()
        if (json.success) {
          const p = json.data
          setProduct({
            name: p.name,
            slug: p.slug,
            description: p.description,
            categoryId: p.categoryId,
            tags: p.tags?.join(', ') ?? '',
            status: p.status,
            scheduledPublish: p.publishedAt ? new Date(p.publishedAt).toISOString().slice(0, 16) : '',
            soldAsPair: p.soldAsPair,
            personalizationEnabled: p.personalizationEnabled,
            personalizationLabel: p.personalizationLabel ?? '',
            giftWrappingEligible: p.giftWrappingEligible,
            occasions: p.occasions ?? [],
            metaTitle: p.metaTitle ?? '',
            metaDescription: p.metaDescription ?? '',
            variants: p.variants.map((v: {
              id: string
              color: string | null
              size: string | null
              material: string | null
              sku: string
              price: number
              salePrice: number | null
              saleStart: string | null
              saleEnd: string | null
              stock: number
            }) => ({
              id: v.id,
              color: v.color ?? '',
              size: v.size ?? '',
              material: v.material ?? '',
              sku: v.sku,
              price: v.price,
              salePrice: v.salePrice ?? ('' as unknown as number),
              saleStart: v.saleStart ? new Date(v.saleStart).toISOString().slice(0, 16) : '',
              saleEnd: v.saleEnd ? new Date(v.saleEnd).toISOString().slice(0, 16) : '',
              stock: v.stock,
            })),
            images: p.images.map((img: { id: string; url: string; publicId: string; order: number }, i: number) => ({
              id: img.id,
              url: img.url,
              publicId: img.publicId,
              order: img.order,
              isPrimary: i === 0,
            })),
            relatedProductIds: p.relatedProducts?.map((rp: { id: string }) => rp.id) ?? [],
          })
        } else {
          toast.error('Failed to load product')
          router.push('/admin/products')
        }
      } catch {
        toast.error('Failed to load product')
        router.push('/admin/products')
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [params.id, router])

  const handleSubmit = async (data: ProductFormValues) => {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/products/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Product saved successfully')
        router.refresh()
      } else {
        toast.error(json.error ?? 'Failed to save product')
      }
    } catch {
      toast.error('Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Edit Product</h1>
        <p className="text-sm text-muted-foreground">{product.name}</p>
      </div>
      <ProductForm
        defaultValues={product}
        onSubmit={handleSubmit}
        isLoading={saving}
        mode="edit"
      />
    </div>
  )
}
