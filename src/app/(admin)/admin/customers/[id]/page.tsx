'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2, Mail, Phone, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import OrderStatusBadge from '@/components/admin/OrderStatusBadge'
import { formatPrice, formatDate, getInitials, getAvatarColor } from '@/lib/utils'
import { toast } from 'sonner'

interface CustomerDetail {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  isActive: boolean
  createdAt: string
  addresses: Array<{
    id: string
    firstName: string
    lastName: string
    phone: string
    line1: string
    line2: string | null
    city: string
    province: string
    isDefault: boolean
  }>
  orders: Array<{
    id: string
    orderNumber: string
    status: string
    total: number
    paymentMethod: string
    itemCount: number
    createdAt: string
  }>
  totalOrders: number
  wishlistCount: number
  reviewCount: number
  reviews: Array<{
    id: string
    rating: number
    comment: string
    createdAt: string
    product: { id: string; name: string; slug: string }
  }>
  auditLogs: Array<{
    id: string
    action: string
    note: string | null
    createdAt: string
    admin: { id: string; name: string }
  }>
}

export default function CustomerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [note, setNote] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await fetch(`/api/admin/customers/${params.id}`)
        const json = await res.json()
        if (json.success) setCustomer(json.data)
        else toast.error('Customer not found')
      } catch {
        toast.error('Failed to load customer')
      } finally {
        setLoading(false)
      }
    }
    fetchCustomer()
  }, [params.id])

  const handleBanToggle = async () => {
    if (!customer) return
    setActionLoading(true)
    try {
      const action = customer.isActive ? 'ban' : 'unban'
      const res = await fetch(`/api/admin/customers/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, note: `Admin ${action}ned this customer` }),
      })
      const json = await res.json()
      if (json.success) {
        setCustomer((prev) => prev ? { ...prev, isActive: !prev.isActive } : prev)
        toast.success(customer.isActive ? 'Customer banned' : 'Customer unbanned')
      } else {
        toast.error(json.error ?? 'Action failed')
      }
    } catch {
      toast.error('Failed to perform action')
    } finally {
      setActionLoading(false)
    }
  }

  const handleNoteSave = async () => {
    if (!note.trim()) return
    setSavingNote(true)
    try {
      await fetch(`/api/admin/customers/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'updateNote', note: note.trim() }),
      })
      toast.success('Note saved')
    } catch {
      toast.error('Failed to save note')
    } finally {
      setSavingNote(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!customer) {
    return <div className="text-center py-12 text-muted-foreground">Customer not found</div>
  }

  return (
    <div>
      {/* Back */}
      <Button variant="ghost" className="mb-4" onClick={() => router.push('/admin/customers')}>
        &larr; Back to Customers
      </Button>

      {/* Profile Card */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={customer.image ?? undefined} alt={customer.name} />
                <AvatarFallback className="text-lg" style={{ backgroundColor: getAvatarColor(customer.name) }}>
                  {getInitials(customer.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-display text-2xl font-bold text-foreground">{customer.name}</h1>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{customer.email}</span>
                  {customer.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</span>}
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Joined {formatDate(customer.createdAt)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!customer.isActive && (
                <Badge variant="destructive">Banned</Badge>
              )}
              <Button
                variant={customer.isActive ? 'destructive' : 'outline'}
                onClick={() => {
                  const msg = customer.isActive
                    ? 'Ban this customer? They will not be able to log in or place orders.'
                    : 'Unban this customer? They will regain access to their account.'
                  if (window.confirm(msg)) handleBanToggle()
                }}
                disabled={actionLoading}
              >
                {actionLoading && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                {customer.isActive ? 'Ban Customer' : 'Unban Customer'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-foreground">{customer.totalOrders}</p>
            <p className="text-sm text-muted-foreground">Total Orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-foreground">{customer.wishlistCount}</p>
            <p className="text-sm text-muted-foreground">Wishlist Items</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-foreground">{customer.reviewCount}</p>
            <p className="text-sm text-muted-foreground">Reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {customer.orders.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No orders yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customer.orders.map((order) => (
                      <TableRow
                        key={order.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => router.push(`/admin/orders/${order.id}`)}
                      >
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{order.itemCount}</TableCell>
                        <TableCell className="font-accent font-semibold">{formatPrice(order.total)}</TableCell>
                        <TableCell className="text-sm">{order.paymentMethod}</TableCell>
                        <TableCell><OrderStatusBadge status={order.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wishlist" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground py-8">
                {customer.wishlistCount} item(s) in wishlist
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Internal Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder="Add a note about this customer..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                />
                <Button
                  onClick={handleNoteSave}
                  disabled={savingNote || !note.trim()}
                >
                  {savingNote && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                  Save Note
                </Button>
              </div>
              <Separator />
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Activity Log</h4>
                {customer.auditLogs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activity recorded</p>
                ) : (
                  <div className="space-y-2">
                    {customer.auditLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-2 text-sm">
                        <div className="min-w-[80px] text-xs text-muted-foreground">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </div>
                        <div className="font-medium">{log.action}</div>
                        {log.note && <div className="text-muted-foreground">— {log.note}</div>}
                        <div className="text-xs text-muted-foreground ml-auto">by {log.admin.name}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
