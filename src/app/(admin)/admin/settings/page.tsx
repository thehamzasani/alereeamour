'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  isActive: boolean
}

export default function AdminSettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [adminRole, setAdminRole] = useState<string | null>(null)

  // Store Info
  const [storeName, setStoreName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [address, setAddress] = useState('')

  // Shipping
  const [freeShippingAbove, setFreeShippingAbove] = useState('2000')

  // Toggles
  const [codEnabled, setCodEnabled] = useState(true)
  const [giftCardsEnabled, setGiftCardsEnabled] = useState(true)
  const [autoApproveReviews, setAutoApproveReviews] = useState(false)
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [maintenanceMessage, setMaintenanceMessage] = useState('')

  // Admin Users
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [addAdminOpen, setAddAdminOpen] = useState(false)
  const [newAdminName, setNewAdminName] = useState('')
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [newAdminPassword, setNewAdminPassword] = useState('')
  const [newAdminRole, setNewAdminRole] = useState('STAFF')

  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const res = await fetch('/api/admin/settings')
        const json = await res.json()
        if (json.success) {
          // Check role via the session
          const sessionRes = await fetch('/api/auth/session')
          const session = await sessionRes.json()
          const role = session?.user?.adminRole
          setAdminRole(role)

          if (role !== 'SUPER_ADMIN') {
            // MANAGER/STAFF redirected
            router.push('/admin')
            return
          }

          const s = json.data
          setStoreName(s.storeName ?? 'Alaree Amour')
          setContactEmail(s.contactEmail ?? 'hello@alareeamour.pk')
          setContactPhone(s.contactPhone ?? '')
          setAddress(s.address ?? '')
          setFreeShippingAbove(String(s.freeShippingAbove ?? 2000))
          setCodEnabled(s.codEnabled ?? true)
          setGiftCardsEnabled(s.giftCardsEnabled ?? true)
          setAutoApproveReviews(s.autoApproveReviews ?? false)
          setMaintenanceMode(s.maintenanceMode ?? false)
          setMaintenanceMessage(s.maintenanceMessage ?? "We're sprucing things up. Back soon!")
        }
      } catch {
        toast.error('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }
    checkAccess()
  }, [router])

  useEffect(() => {
    if (adminRole === 'SUPER_ADMIN') {
      const fetchAdmins = async () => {
        try {
          const res = await fetch('/api/admin/settings/admins')
          const json = await res.json()
          if (json.success) setAdminUsers(json.data)
        } catch { /* ignore */ }
      }
      fetchAdmins()
    }
  }, [adminRole])

  const debouncedSave = (field: string, value: unknown) => {
    if (debounceTimers.current[field]) {
      clearTimeout(debounceTimers.current[field])
    }
    debounceTimers.current[field] = setTimeout(async () => {
      try {
        await fetch('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [field]: value }),
        })
        toast.success('Settings saved')
      } catch {
        toast.error('Failed to save')
      }
    }, 500)
  }

  const handleToggleChange = (field: string, value: boolean) => {
    const setters: Record<string, (v: boolean) => void> = {
      codEnabled: setCodEnabled,
      giftCardsEnabled: setGiftCardsEnabled,
      autoApproveReviews: setAutoApproveReviews,
      maintenanceMode: setMaintenanceMode,
    }
    setters[field]?.(value)
    debouncedSave(field, value)
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          contactEmail,
          contactPhone,
          address,
          freeShippingAbove: parseFloat(freeShippingAbove) || 2000,
          maintenanceMessage,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Settings saved')
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleAddAdmin = async () => {
    if (!newAdminName.trim() || !newAdminEmail.trim() || !newAdminPassword.trim()) {
      toast.error('All fields required')
      return
    }
    try {
      const res = await fetch('/api/admin/settings/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newAdminName.trim(),
          email: newAdminEmail.trim(),
          password: newAdminPassword,
          role: newAdminRole,
        }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Admin user created')
        setAddAdminOpen(false)
        setNewAdminName('')
        setNewAdminEmail('')
        setNewAdminPassword('')
        setNewAdminRole('STAFF')
        // Refresh
        const listRes = await fetch('/api/admin/settings/admins')
        const listJson = await listRes.json()
        if (listJson.success) setAdminUsers(listJson.data)
      } else {
        toast.error(json.error ?? 'Failed to create admin')
      }
    } catch {
      toast.error('Failed to create admin')
    }
  }

  const handleChangeRole = async (adminId: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/settings/admins/${adminId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Role updated')
        setAdminUsers((prev) => prev.map((a) => (a.id === adminId ? { ...a, role } : a)))
      } else {
        toast.error(json.error ?? 'Failed to update role')
      }
    } catch {
      toast.error('Failed to update role')
    }
  }

  const handleToggleAdminActive = async (admin: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/settings/admins/${admin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !admin.isActive }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Admin ${admin.isActive ? 'deactivated' : 'activated'}`)
        setAdminUsers((prev) => prev.map((a) => (a.id === admin.id ? { ...a, isActive: !a.isActive } : a)))
      } else {
        toast.error(json.error ?? 'Failed to toggle')
      }
    } catch {
      toast.error('Failed to toggle admin')
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="h-4 w-64 bg-muted rounded animate-pulse" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 w-full bg-muted rounded animate-pulse" />
        ))}
      </div>
    )
  }

  if (adminRole !== 'SUPER_ADMIN') {
    return null // will redirect
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage store configuration</p>
        </div>
        <Button onClick={handleSaveAll} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
          Save All
        </Button>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Store Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Store Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Store Name</Label>
              <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} />
            </div>
            <div>
              <Label>Contact Email</Label>
              <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+92 300 1234567" />
            </div>
            <div>
              <Label>Address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* PayFast */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">PayFast</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Merchant ID</Label>
              <Input type="password" value="••••••••••••" disabled placeholder="Configured via environment" />
            </div>
            <div>
              <Label>Merchant Key</Label>
              <Input type="password" value="••••••••••••" disabled placeholder="Configured via environment" />
            </div>
            <div>
              <Label>Passphrase</Label>
              <Input type="password" value="••••••••••••" disabled placeholder="Configured via environment" />
            </div>
            <div className="flex items-center justify-between">
              <Label>Sandbox Mode</Label>
              <Badge variant="secondary">Managed via PAYFAST_SANDBOX env</Badge>
            </div>
            {process.env.NEXT_PUBLIC_PAYFAST_SANDBOX === 'false' && (
              <div className="rounded border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-3">
                <p className="text-xs text-red-700 dark:text-red-400 font-medium">
                  Live mode — real payments will be processed
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* COD */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cash on Delivery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Enable COD</Label>
              <Switch checked={codEnabled} onCheckedChange={(v) => handleToggleChange('codEnabled', v)} />
            </div>
            <p className="text-xs text-muted-foreground">
              Per-zone COD fees are managed in the Shipping page. Default fee: PKR 50.
            </p>
          </CardContent>
        </Card>

        {/* Shipping */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shipping</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Free Shipping Above (PKR)</Label>
              <Input
                type="number"
                min={0}
                step="any"
                value={freeShippingAbove}
                onChange={(e) => setFreeShippingAbove(e.target.value)}
                onBlur={() => debouncedSave('freeShippingAbove', parseFloat(freeShippingAbove) || 2000)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Per-zone rates are managed in the Shipping page.
            </p>
          </CardContent>
        </Card>

        {/* Gift Cards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gift Cards</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Enable Gift Cards</Label>
              <Switch checked={giftCardsEnabled} onCheckedChange={(v) => handleToggleChange('giftCardsEnabled', v)} />
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Auto-approve new reviews</Label>
              <Switch checked={autoApproveReviews} onCheckedChange={(v) => handleToggleChange('autoApproveReviews', v)} />
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Maintenance Mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Enable Maintenance Mode</Label>
                <p className="text-xs text-muted-foreground">Hides the storefront from visitors</p>
              </div>
              <Switch checked={maintenanceMode} onCheckedChange={(v) => handleToggleChange('maintenanceMode', v)} />
            </div>
            {maintenanceMode && (
              <>
                <div>
                  <Label>Maintenance Message</Label>
                  <Input value={maintenanceMessage} onChange={(e) => setMaintenanceMessage(e.target.value)} />
                </div>
                <div className="rounded border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30 p-3">
                  <p className="text-xs text-red-700 dark:text-red-400 font-medium">
                    This will hide the store from all visitors
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Admin Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Admin Users</CardTitle>
            <Button size="sm" onClick={() => setAddAdminOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Admin
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                    <th className="pb-2 pr-3">Name</th>
                    <th className="pb-2 pr-3">Email</th>
                    <th className="pb-2 pr-3">Role</th>
                    <th className="pb-2 pr-3">Status</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((admin) => (
                    <tr key={admin.id} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium">{admin.name}</td>
                      <td className="py-2 pr-3 text-muted-foreground">{admin.email}</td>
                      <td className="py-2 pr-3">
                        <Select value={admin.role} onValueChange={(v) => handleChangeRole(admin.id, v)}>
                          <SelectTrigger className="h-7 w-[130px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                            <SelectItem value="MANAGER">Manager</SelectItem>
                            <SelectItem value="STAFF">Staff</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-2 pr-3">
                        <Badge variant={admin.isActive ? 'default' : 'secondary'} className="text-xs">
                          {admin.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleToggleAdminActive(admin)}
                        >
                          {admin.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {adminUsers.length === 0 && (
                    <tr><td colSpan={5} className="py-4 text-center text-sm text-muted-foreground">No admin users</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Admin Dialog */}
      <Dialog open={addAdminOpen} onOpenChange={setAddAdminOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Admin User</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} />
            </div>
            <div>
              <Label>Temporary Password</Label>
              <Input type="password" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={newAdminRole} onValueChange={setNewAdminRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="STAFF">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAddAdminOpen(false)}>Cancel</Button>
              <Button onClick={handleAddAdmin}>Create Admin</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
