'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSession } from 'next-auth/react'
import { MapPin, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { addressSchema } from '@/lib/validations/address'
import { PAKISTAN_CITIES, CITY_TO_PROVINCE } from '@/constants'
import { cn } from '@/lib/utils'
import { z } from 'zod'

type AddressFormValues = z.infer<typeof addressSchema>

interface AddressData {
  id: string
  firstName: string
  lastName: string
  phone: string
  line1: string
  line2?: string | null
  city: string
  province: string
  isDefault: boolean
}

interface AddressFormProps {
  onSubmit: (data: { addressId?: string } & AddressFormValues & { saveAddress: boolean }) => void
  loading?: boolean
}

export default function AddressForm({ onSubmit, loading }: AddressFormProps) {
  const { data: session } = useSession()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', line1: '', line2: '', city: '', province: '' },
  })

  const selectedCity = watch('city')

  // Auto-fill province based on city
  useEffect(() => {
    if (selectedCity && CITY_TO_PROVINCE[selectedCity]) {
      setValue('province', CITY_TO_PROVINCE[selectedCity], { shouldValidate: true })
    }
  }, [selectedCity, setValue])

  // Fetch saved addresses
  const savedAddresses: AddressData[] = [] // Will be fetched in the checkout page and passed as prop ideally

  const handleFormSubmit = (data: AddressFormValues) => {
    onSubmit({ ...data, saveAddress: true })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {savedAddresses.length > 0 && (
        <>
          <div className="space-y-2">
            <Label>Saved Addresses</Label>
            <div className="grid gap-2">
              {savedAddresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors hover:border-brand',
                  )}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{addr.firstName} {addr.lastName}</p>
                    <p className="text-muted-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                    <p className="text-muted-foreground">{addr.city}, {addr.province}</p>
                    <p className="text-muted-foreground">{addr.phone}</p>
                  </div>
                  {addr.isDefault && <Check className="h-4 w-4 text-brand shrink-0" />}
                </button>
              ))}
            </div>
          </div>
          <Separator />
        </>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" {...register('firstName')} />
          {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">Last Name</Label>
          <Input id="lastName" {...register('lastName')} />
          {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone Number</Label>
        <Input id="phone" type="tel" {...register('phone')} placeholder="03XX-XXXXXXX" />
        {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="line1">Address Line 1</Label>
        <Input id="line1" {...register('line1')} placeholder="House/Street/Apartment" />
        {errors.line1 && <p className="text-xs text-destructive">{errors.line1.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="line2">Address Line 2 (optional)</Label>
        <Input id="line2" {...register('line2')} placeholder="Area/Landmark" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="city">City</Label>
          <Select value={selectedCity} onValueChange={(v) => setValue('city', v, { shouldValidate: true })}>
            <SelectTrigger id="city">
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {PAKISTAN_CITIES.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="province">Province</Label>
          <Input id="province" {...register('province')} readOnly className="bg-muted" />
          {errors.province && <p className="text-xs text-destructive">{errors.province.message}</p>}
        </div>
      </div>

      {session?.user && (
        <div className="flex items-center gap-2">
          <Checkbox id="saveAddress" />
          <Label htmlFor="saveAddress" className="text-sm text-muted-foreground">Save this address for next time</Label>
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Saving...' : 'Continue to Shipping'}
      </Button>
    </form>
  )
}
