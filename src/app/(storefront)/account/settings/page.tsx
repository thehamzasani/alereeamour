'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { PAKISTAN_CITIES, CITY_TO_PROVINCE } from '@/constants'

interface Address {
  id: string
  firstName: string
  lastName: string
  phone: string
  line1: string
  line2: string | null
  city: string
  province: string
  isDefault: boolean
}

export default function SettingsPage() {
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [addressDialogOpen, setAddressDialogOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [addrFirstName, setAddrFirstName] = useState('')
  const [addrLastName, setAddrLastName] = useState('')
  const [addrPhone, setAddrPhone] = useState('')
  const [addrLine1, setAddrLine1] = useState('')
  const [addrLine2, setAddrLine2] = useState('')
  const [addrCity, setAddrCity] = useState('')
  const [addrProvince, setAddrProvince] = useState('')
  const [savingAddress, setSavingAddress] = useState(false)

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const res = await fetch('/api/users/me')
      if (!res.ok) throw new Error('Failed to fetch profile')
      const json = await res.json()
      if (!json.data) throw new Error('No profile data')
      setName(json.data.name ?? '')
      setPhone(json.data.phone ?? '')
      return json.data as { id: string; name: string; email: string; image: string | null; phone: string | null; addresses: Address[] }
    },
  })

  const saveProfile = async () => {
    setSavingProfile(true)
    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })
      if (!res.ok) throw new Error('Failed to save')
      toast.success('Profile updated')
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      toast.error('Password must contain uppercase, lowercase, and a number')
      return
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setSavingPassword(true)
    try {
      const res = await fetch('/api/users/me/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to change password')
      toast.success('Password changed')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  const openAddressDialog = (address?: Address) => {
    if (address) {
      setEditingAddress(address)
      setAddrFirstName(address.firstName)
      setAddrLastName(address.lastName)
      setAddrPhone(address.phone)
      setAddrLine1(address.line1)
      setAddrLine2(address.line2 ?? '')
      setAddrCity(address.city)
      setAddrProvince(address.province)
    } else {
      setEditingAddress(null)
      setAddrFirstName('')
      setAddrLastName('')
      setAddrPhone('')
      setAddrLine1('')
      setAddrLine2('')
      setAddrCity('')
      setAddrProvince('')
    }
    setAddressDialogOpen(true)
  }

  const saveAddress = async () => {
    if (!addrFirstName || !addrLastName || !addrPhone || !addrLine1 || !addrCity) {
      toast.error('Please fill in all required fields')
      return
    }
    setSavingAddress(true)
    try {
      const province = addrProvince || CITY_TO_PROVINCE[addrCity] || ''
      const body = {
        firstName: addrFirstName,
        lastName: addrLastName,
        phone: addrPhone,
        line1: addrLine1,
        line2: addrLine2 || undefined,
        city: addrCity,
        province,
      }

      let res: Response
      if (editingAddress) {
        res = await fetch(`/api/users/me/addresses/${editingAddress.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      } else {
        res = await fetch('/api/users/me/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      }

      if (!res.ok) throw new Error('Failed to save address')
      toast.success(editingAddress ? 'Address updated' : 'Address added')
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
      setAddressDialogOpen(false)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save address')
    } finally {
      setSavingAddress(false)
    }
  }

  const deleteAddress = async (id: string) => {
    try {
      const res = await fetch(`/api/users/me/addresses/${id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to delete')
      toast.success('Address deleted')
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete address')
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    )
  }

  const addresses = profile?.addresses ?? []

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Account Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your profile, addresses, and security.</p>
      </div>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Profile</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Full Name</Label>
            <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email">Email</Label>
            <Input id="settings-email" value={profile?.email ?? ''} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-phone">Phone</Label>
            <Input id="settings-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03XX XXXXXXX" />
          </div>
          <Button onClick={saveProfile} disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-foreground">Addresses</h2>
          <Button size="sm" variant="outline" onClick={() => openAddressDialog()}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add Address
          </Button>
        </div>
        {addresses.length > 0 ? (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div key={addr.id} className="flex items-start justify-between rounded-lg border border-border p-4">
                <div className="space-y-0.5 text-sm">
                  <p className="font-medium text-foreground">
                    {addr.firstName} {addr.lastName}
                    {addr.isDefault && (
                      <span className="ml-2 text-[10px] text-brand">Default</span>
                    )}
                  </p>
                  <p className="text-muted-foreground">{addr.phone}</p>
                  <p className="text-muted-foreground">{addr.line1}</p>
                  {addr.line2 && <p className="text-muted-foreground">{addr.line2}</p>}
                  <p className="text-muted-foreground">
                    {addr.city}, {addr.province}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openAddressDialog(addr)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteAddress(addr.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No addresses saved yet.</p>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Change Password</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-current-pw">Current Password</Label>
            <Input
              id="settings-current-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-new-pw">New Password</Label>
            <Input
              id="settings-new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Min 8 characters, must include uppercase, lowercase, and a number.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-confirm-pw">Confirm New Password</Label>
            <Input
              id="settings-confirm-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button onClick={savePassword} disabled={savingPassword}>
            {savingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </div>
      </section>

      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAddress ? 'Edit Address' : 'Add Address'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input value={addrFirstName} onChange={(e) => setAddrFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input value={addrLastName} onChange={(e) => setAddrLastName(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} placeholder="03XX XXXXXXX" />
            </div>
            <div className="space-y-2">
              <Label>Address Line 1</Label>
              <Input value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Address Line 2 (optional)</Label>
              <Input value={addrLine2} onChange={(e) => setAddrLine2(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>City</Label>
                <Select
                  value={addrCity}
                  onValueChange={(v) => {
                    setAddrCity(v)
                    setAddrProvince(CITY_TO_PROVINCE[v] ?? '')
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAKISTAN_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Province</Label>
                <Input value={addrProvince} onChange={(e) => setAddrProvince(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddressDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveAddress} disabled={savingAddress}>
              {savingAddress ? 'Saving...' : 'Save Address'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
