'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import {
  Upload, X, Star, GripVertical, Plus, Trash2, Search, Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { OCCASIONS, PRODUCT_CATEGORIES } from '@/constants'

const productFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  slug: z.string().min(1, 'Slug is required').max(200),
  description: z.string().min(1, 'Description is required'),
  categoryId: z.string().min(1, 'Category is required'),
  tags: z.string().default(''),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']),
  scheduledPublish: z.string().optional(),
  soldAsPair: z.boolean(),
  personalizationEnabled: z.boolean(),
  personalizationLabel: z.string().max(100).optional(),
  giftWrappingEligible: z.boolean(),
  occasions: z.array(z.string()),
  metaTitle: z.string().max(200).optional(),
  metaDescription: z.string().max(500).optional(),
  variants: z.array(z.object({
    id: z.string().optional(),
    color: z.string().optional(),
    size: z.string().optional(),
    material: z.string().optional(),
    sku: z.string().min(1, 'SKU is required'),
    price: z.coerce.number().positive('Price must be positive'),
    salePrice: z.coerce.number().positive().optional().or(z.literal('')),
    saleStart: z.string().optional(),
    saleEnd: z.string().optional(),
    stock: z.coerce.number().int().min(0).default(0),
  })).min(1, 'At least one variant is required'),
  images: z.array(z.object({
    id: z.string().optional(),
    url: z.string(),
    publicId: z.string(),
    order: z.number().int().min(0),
    isPrimary: z.boolean().optional(),
  })).min(1, 'At least one image is required'),
  relatedProductIds: z.array(z.string()).max(4).default([]),
})

export type ProductFormValues = z.infer<typeof productFormSchema>

interface RelatedProduct {
  id: string
  name: string
  slug: string
}

interface ProductFormProps {
  defaultValues?: Partial<ProductFormValues>
  onSubmit: (data: ProductFormValues) => Promise<void>
  isLoading?: boolean
  mode?: 'create' | 'edit'
}

function generateSku(name: string, color?: string, size?: string): string {
  const namePart = name ? name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase() : 'PROD'
  const colorPart = color ? color.replace(/[^a-zA-Z0-9]/g, '').substring(0, 3).toUpperCase() : 'XXX'
  const sizePart = size ? size.toUpperCase() : 'OS'
  return `${namePart}-${colorPart}-${sizePart}`
}

export default function ProductForm({
  defaultValues,
  onSubmit,
  isLoading: externalLoading,
  mode = 'create',
}: ProductFormProps) {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<RelatedProduct[]>([])
  const [searching, setSearching] = useState(false)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      categoryId: '',
      tags: '',
      status: 'DRAFT',
      scheduledPublish: '',
      soldAsPair: false,
      personalizationEnabled: false,
      personalizationLabel: '',
      giftWrappingEligible: true,
      occasions: [],
      metaTitle: '',
      metaDescription: '',
      variants: [{ color: '', size: '', material: '', sku: '', price: '' as unknown as number, salePrice: '' as unknown as number, saleStart: '', saleEnd: '', stock: 0 }],
      images: [],
      relatedProductIds: [],
      ...defaultValues,
    },
  })

  const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
    control: form.control,
    name: 'variants',
  })

  const { fields: imageFields, append: appendImage, remove: removeImage } = useFieldArray({
    control: form.control,
    name: 'images',
  })

  const watchedName = form.watch('name')
  const watchedStatus = form.watch('status')
  const watchedPersonalizationEnabled = form.watch('personalizationEnabled')
  const watchedVariants = form.watch('variants')
  const watchedRelatedProductIds = form.watch('relatedProductIds')

  useEffect(() => {
    if (mode === 'create' && watchedName) {
      const slug = watchedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
      form.setValue('slug', slug)
    }
  }, [watchedName, mode, form])

  const autoGenerateSku = useCallback((index: number) => {
    const variant = watchedVariants[index]
    if (variant) {
      const sku = generateSku(watchedName, variant.color, variant.size)
      form.setValue(`variants.${index}.sku`, sku)
    }
  }, [watchedVariants, watchedName, form])

  const uploadImage = async (file: File): Promise<{ url: string; publicId: string } | null> => {
    try {
      setUploading(true)
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'products' }),
      })
      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error ?? 'Failed to get upload params')
        return null
      }
      const { data: params } = await res.json()

      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', params.folder)
      formData.append('api_key', params.apiKey)
      formData.append('timestamp', params.timestamp.toString())
      formData.append('signature', params.signature)

      const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${params.cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!cloudRes.ok) {
        toast.error('Failed to upload image to Cloudinary')
        return null
      }
      const cloudData = await cloudRes.json()
      return { url: cloudData.secure_url, publicId: cloudData.public_id }
    } catch {
      toast.error('Image upload failed')
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'))
    if (files.length === 0) return
    const currentImages = form.getValues('images') ?? []
    for (const file of files) {
      const result = await uploadImage(file)
      if (result) {
        const isPrimary = currentImages.length === 0 && imageFields.length === 0
        appendImage({ url: result.url, publicId: result.publicId, order: imageFields.length, isPrimary })
      }
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'))
    if (files.length === 0) return
    for (const file of files) {
      const result = await uploadImage(file)
      if (result) {
        const currentImages = form.getValues('images') ?? []
        const isPrimary = currentImages.length === 0 && imageFields.length === 0
        appendImage({ url: result.url, publicId: result.publicId, order: imageFields.length, isPrimary })
      }
    }
    e.target.value = ''
  }

  const setPrimaryImage = (index: number) => {
    const currentImages = form.getValues('images') ?? []
    const updated = currentImages.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }))
    updated.forEach((img, i) => {
      form.setValue(`images.${i}`, img)
    })
  }

  const moveImage = (fromIndex: number, toIndex: number) => {
    const currentImages = form.getValues('images') ?? []
    if (toIndex < 0 || toIndex >= currentImages.length) return
    const updated = [...currentImages]
    const [moved] = updated.splice(fromIndex, 1)
    updated.splice(toIndex, 0, moved)
    updated.forEach((img, i) => {
      form.setValue(`images.${i}`, { ...img, order: i })
    })
  }

  const handleRelatedSearch = useCallback(async (q: string) => {
    setSearchQuery(q)
    if (q.length < 2) {
      setSearchResults([])
      return
    }
    setSearching(true)
    try {
      const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=8`)
      const json = await res.json()
      if (json.success) {
        setSearchResults(json.data.map((p: { id: string; name: string; slug: string }) => ({
          id: p.id, name: p.name, slug: p.slug,
        })))
      }
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }, [])

  const addRelatedProduct = (product: RelatedProduct) => {
    const current = form.getValues('relatedProductIds') ?? []
    if (current.includes(product.id)) return
    if (current.length >= 4) {
      toast.error('Maximum 4 related products')
      return
    }
    form.setValue('relatedProductIds', [...current, product.id])
    setSearchResults([])
    setSearchQuery('')
  }

  const removeRelatedProduct = (id: string) => {
    const current = form.getValues('relatedProductIds') ?? []
    form.setValue('relatedProductIds', current.filter((pid) => pid !== id))
  }

  const handleSubmit = form.handleSubmit(async (data) => {
    const payload = {
      ...data,
      tags: data.tags
        ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      publishedAt: data.status === 'ACTIVE' && !data.scheduledPublish
        ? new Date().toISOString()
        : data.scheduledPublish || null,
      variants: data.variants.map((v) => ({
        id: v.id || undefined,
        color: v.color || null,
        size: v.size || null,
        material: v.material || null,
        sku: v.sku,
        price: Number(v.price),
        salePrice: v.salePrice ? Number(v.salePrice) : null,
        saleStart: v.saleStart || null,
        saleEnd: v.saleEnd || null,
        stock: Number(v.stock),
      })),
      images: data.images.map((img, i) => ({
        id: img.id || undefined,
        url: img.url,
        publicId: img.publicId,
        order: i,
      })),
      relatedProductIds: data.relatedProductIds,
    }
    await onSubmit(payload as unknown as ProductFormValues)
  })

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input id="name" {...form.register('name')} placeholder="e.g. Couple Engraved Bracelet Set" />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.categoryId && (
                <p className="text-sm text-destructive">{form.formState.errors.categoryId.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input id="tags" {...form.register('tags')} placeholder="e.g. bestseller, new, trending" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status *</Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DRAFT">Draft</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="ARCHIVED">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {watchedStatus === 'DRAFT' && (
              <div className="space-y-2">
                <Label htmlFor="scheduledPublish">Schedule Publish</Label>
                <Input id="scheduledPublish" type="datetime-local" {...form.register('scheduledPublish')} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Textarea
            {...form.register('description')}
            placeholder="Product description... (Markdown supported)"
            rows={6}
          />
          {form.formState.errors.description && (
            <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Supports Markdown: **bold**, *italic*, `code`, [links](url)
          </p>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Product Images *</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
              'hover:border-brand hover:bg-brand-light/10',
              uploading && 'opacity-50 pointer-events-none'
            )}
            onClick={() => document.getElementById('image-upload-input')?.click()}
          >
            <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {uploading ? 'Uploading...' : 'Drag & drop images here, or click to select'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP up to 5MB</p>
            <input
              id="image-upload-input"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
              disabled={uploading}
            />
          </div>

          {form.formState.errors.images && (
            <p className="text-sm text-destructive">{form.formState.errors.images.message}</p>
          )}

          {imageFields.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {imageFields.map((field, index) => {
                const isPrimary = form.watch(`images.${index}.isPrimary`) ?? index === 0
                return (
                  <div key={field.id} className="relative group border rounded-lg overflow-hidden aspect-square">
                    <img
                      src={field.url}
                      alt={`Product image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white hover:text-white hover:bg-white/20"
                        onClick={(e) => { e.stopPropagation(); moveImage(index, index - 1) }}
                        disabled={index === 0}
                      >
                        <GripVertical className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-amber-400 hover:text-amber-300 hover:bg-white/20"
                        onClick={(e) => { e.stopPropagation(); setPrimaryImage(index) }}
                      >
                        <Star className={cn('h-3.5 w-3.5', isPrimary && 'fill-amber-400')} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive hover:bg-white/20"
                        onClick={(e) => { e.stopPropagation(); removeImage(index) }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {isPrimary && (
                      <Badge className="absolute top-1 left-1 text-[10px] px-1.5 py-0 bg-amber-500 text-white">
                        Primary
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Variants */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Variants *</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendVariant({ color: '', size: '', material: '', sku: '', price: '' as unknown as number, salePrice: '' as unknown as number, saleStart: '', saleEnd: '', stock: 0 })}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Variant
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Color</th>
                  <th className="text-left p-2 font-medium">Size</th>
                  <th className="text-left p-2 font-medium">Material</th>
                  <th className="text-left p-2 font-medium">SKU</th>
                  <th className="text-left p-2 font-medium">Price (PKR)</th>
                  <th className="text-left p-2 font-medium">Sale Price</th>
                  <th className="text-left p-2 font-medium">Sale Start</th>
                  <th className="text-left p-2 font-medium">Sale End</th>
                  <th className="text-left p-2 font-medium">Stock</th>
                  <th className="w-10 p-2"></th>
                </tr>
              </thead>
              <tbody>
                {variantFields.map((field, index) => (
                  <tr key={field.id} className="border-b hover:bg-muted/30">
                    <td className="p-1">
                      <div className="flex items-center gap-1">
                        <input
                          type="color"
                          className="w-6 h-6 rounded border cursor-pointer p-0"
                          value={form.watch(`variants.${index}.color`) || '#000000'}
                          onChange={(e) => { form.setValue(`variants.${index}.color`, e.target.value); autoGenerateSku(index) }}
                        />
                        <Input
                          className="w-20 h-8 text-xs"
                          placeholder="Color"
                          {...form.register(`variants.${index}.color`, { onChange: () => autoGenerateSku(index) })}
                        />
                      </div>
                    </td>
                    <td className="p-1">
                      <Input
                        className="w-16 h-8 text-xs"
                        placeholder="Size"
                        {...form.register(`variants.${index}.size`, { onChange: () => autoGenerateSku(index) })}
                      />
                    </td>
                    <td className="p-1">
                      <Input
                        className="w-20 h-8 text-xs"
                        placeholder="Material"
                        {...form.register(`variants.${index}.material`)}
                      />
                    </td>
                    <td className="p-1">
                      <Input className="w-24 h-8 text-xs font-mono" {...form.register(`variants.${index}.sku`)} />
                    </td>
                    <td className="p-1">
                      <Input
                        className="w-20 h-8 text-xs"
                        type="number"
                        step="0.01"
                        min="0"
                        {...form.register(`variants.${index}.price`, { valueAsNumber: true })}
                      />
                    </td>
                    <td className="p-1">
                      <Input
                        className="w-20 h-8 text-xs"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Optional"
                        {...form.register(`variants.${index}.salePrice`, { valueAsNumber: true })}
                      />
                    </td>
                    <td className="p-1">
                      <Controller
                        control={form.control}
                        name={`variants.${index}.saleStart`}
                        render={({ field: sf }) => (
                          <Input
                            className="w-32 h-8 text-xs"
                            type="datetime-local"
                            value={sf.value ?? ''}
                            onChange={sf.onChange}
                          />
                        )}
                      />
                    </td>
                    <td className="p-1">
                      <Controller
                        control={form.control}
                        name={`variants.${index}.saleEnd`}
                        render={({ field: sf }) => (
                          <Input
                            className="w-32 h-8 text-xs"
                            type="datetime-local"
                            value={sf.value ?? ''}
                            onChange={sf.onChange}
                          />
                        )}
                      />
                    </td>
                    <td className="p-1">
                      <Input
                        className="w-16 h-8 text-xs"
                        type="number"
                        min="0"
                        step="1"
                        {...form.register(`variants.${index}.stock`, { valueAsNumber: true })}
                      />
                    </td>
                    <td className="p-1">
                      {variantFields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => removeVariant(index)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {form.formState.errors.variants && (
            <p className="text-sm text-destructive mt-2">{form.formState.errors.variants.message ?? form.formState.errors.variants.root?.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Product Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Sold as Pair (His & Hers)</Label>
              <p className="text-xs text-muted-foreground">Show &ldquo;His &amp; Hers&rdquo; badge on product card</p>
            </div>
            <Controller
              control={form.control}
              name="soldAsPair"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Personalization Enabled</Label>
              <p className="text-xs text-muted-foreground">Allow customers to add text</p>
            </div>
            <Controller
              control={form.control}
              name="personalizationEnabled"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
          {watchedPersonalizationEnabled && (
            <div className="space-y-2 pl-4 border-l-2 border-brand/30">
              <Label htmlFor="personalizationLabel">Personalization Label</Label>
              <Input
                id="personalizationLabel"
                {...form.register('personalizationLabel')}
                placeholder="e.g. Engraving Text, Name on Bracelet"
              />
            </div>
          )}
          <div className="flex items-center justify-between">
            <div>
              <Label>Gift Wrapping Eligible</Label>
              <p className="text-xs text-muted-foreground">Offer gift wrapping option at checkout</p>
            </div>
            <Controller
              control={form.control}
              name="giftWrappingEligible"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Occasions */}
      <Card>
        <CardHeader>
          <CardTitle>Occasions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((occasion) => {
              const isSelected = (form.watch('occasions') ?? []).includes(occasion.value)
              return (
                <Badge
                  key={occasion.value}
                  variant={isSelected ? 'default' : 'outline'}
                  className={cn(
                    'cursor-pointer transition-colors text-sm px-3 py-1.5',
                    isSelected
                      ? 'bg-brand text-white hover:bg-brand-dark'
                      : 'hover:bg-brand-light dark:hover:bg-brand/20'
                  )}
                  onClick={() => {
                    const current = form.getValues('occasions') ?? []
                    if (isSelected) {
                      form.setValue('occasions', current.filter((o) => o !== occasion.value))
                    } else {
                      form.setValue('occasions', [...current, occasion.value])
                    }
                  }}
                >
                  {occasion.label}
                </Badge>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* SEO */}
      <Card>
        <CardHeader>
          <CardTitle>SEO</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="metaTitle">Meta Title</Label>
            <Input
              id="metaTitle"
              {...form.register('metaTitle')}
              placeholder="SEO title (leave empty to use product name)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="metaDescription">Meta Description</Label>
            <Textarea
              id="metaDescription"
              {...form.register('metaDescription')}
              placeholder="SEO description"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground shrink-0">/products/</span>
              <Input
                id="slug"
                {...form.register('slug')}
                placeholder="product-slug"
                className="font-mono text-sm"
              />
            </div>
            {form.formState.errors.slug && (
              <p className="text-sm text-destructive">{form.formState.errors.slug.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Related Products */}
      <Card>
        <CardHeader>
          <CardTitle>Related Products (max 4)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => handleRelatedSearch(e.target.value)}
              className="pl-9"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
            {searchResults.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-card border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {searchResults.map((product) => {
                  const isAlreadySelected = (form.getValues('relatedProductIds') ?? []).includes(product.id)
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={isAlreadySelected}
                      className={cn(
                        'w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors',
                        isAlreadySelected && 'opacity-50 cursor-not-allowed'
                      )}
                      onClick={() => addRelatedProduct(product)}
                    >
                      {product.name}
                      {isAlreadySelected && <span className="text-xs text-muted-foreground ml-2">(already added)</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Selected Related Products */}
          {watchedRelatedProductIds && watchedRelatedProductIds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {watchedRelatedProductIds.map((id) => {
                const product = searchResults.find((p) => p.id === id)
                return (
                  <Badge key={id} variant="secondary" className="gap-1">
                    {product?.name ?? id.substring(0, 8) + '...'}
                    <button
                      type="button"
                      onClick={() => removeRelatedProduct(id)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={externalLoading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={externalLoading || uploading}>
          {(externalLoading || uploading) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {mode === 'create' ? 'Create Product' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}
