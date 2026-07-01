'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts'
import { Download, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice, formatDate } from '@/lib/utils'
import { toast } from 'sonner'

const DATE_PRESETS = [
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
  { label: 'This Month', days: 0 },
  { label: 'Custom', days: -1 },
]

const PIE_COLORS = ['#C2185B', '#D4AF37', '#4CAF82', '#F59E0B', '#7B1FA2', '#3B82F6', '#EF4444']

interface SalesData {
  revenueByDay: { date: string; revenue: number }[]
  totalRevenue: number
  orderCount: number
  avgOrderValue: number
}

interface ProductData {
  id: string
  name: string
  image: string | null
  salesCount: number
  revenue: number
  stock: number
}

interface CustomerData {
  id: string
  name: string
  email: string
  totalSpent: number
  orderCount: number
  lastOrderDate: string | null
}

interface AbandonedCartData {
  id: string
  email: string | null
  itemCount: number
  cartValue: number
  createdAt: string
}

export default function AdminAnalyticsPage() {
  const [datePreset, setDatePreset] = useState(7)
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [loading, setLoading] = useState(true)

  const [salesData, setSalesData] = useState<SalesData | null>(null)
  const [bestSellers, setBestSellers] = useState<ProductData[]>([])
  const [worstPerformers, setWorstPerformers] = useState<ProductData[]>([])
  const [customers, setCustomers] = useState<CustomerData[]>([])
  const [customerPie, setCustomerPie] = useState<{ name: string; value: number }[]>([])
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCartData[]>([])

  const getDateRange = useCallback(() => {
    const now = new Date()
    const end = now.toISOString().slice(0, 10)
    let start: string
    if (datePreset === 0) {
      start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
    } else if (datePreset > 0) {
      start = new Date(now.getTime() - datePreset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    } else {
      start = customStart || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    }
    return { start, end: customEnd || end }
  }, [datePreset, customStart, customEnd])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { start, end } = getDateRange()

    try {
      const params = new URLSearchParams({ dateFrom: start, dateTo: end })
      const res = await fetch(`/api/admin/analytics?${params}`)
      const json = await res.json()
      if (json.success) {
        const d = json.data
        setSalesData(d.sales)
        setBestSellers(d.bestSellers ?? [])
        setWorstPerformers(d.worstPerformers ?? [])
        setCustomers(d.customers ?? [])
        setCustomerPie(d.customerPie ?? [])
        setAbandonedCarts(d.abandonedCarts ?? [])
      }
    } catch {
      toast.error('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }, [getDateRange])

  useEffect(() => { fetchData() }, [fetchData])

  const exportCSV = (data: unknown[], filename: string) => {
    if (data.length === 0) return
    const headers = Object.keys(data[0] as Record<string, unknown>)
    const rows = data.map((row) =>
      headers.map((h) => {
        const v = (row as Record<string, unknown>)[h]
        return typeof v === 'string' && v.includes(',') ? `"${v}"` : String(v ?? '')
      })
    )
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Sales, products, customers, and cart insights</p>
        </div>
      </div>

      {/* Date Range */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {DATE_PRESETS.map((preset) => (
          <Button
            key={preset.days}
            variant={datePreset === preset.days ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDatePreset(preset.days)}
          >
            {preset.label}
          </Button>
        ))}
        {datePreset === -1 && (
          <div className="flex items-center gap-2 ml-2">
            <Input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="h-8 w-36 text-xs" />
            <span className="text-xs text-muted-foreground">to</span>
            <Input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="h-8 w-36 text-xs" />
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border bg-card p-5">
              <div className="h-5 w-32 bg-muted rounded animate-pulse mb-4" />
              <div className="h-48 w-full bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section 1: Sales */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Sales</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportCSV(salesData?.revenueByDay ?? [], 'sales')}>
                <Download className="h-3.5 w-3.5 mr-1" /> CSV
              </Button>
            </CardHeader>
            <CardContent>
              {salesData && (
                <>
                  <div className="mb-4 grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Revenue</p>
                      <p className="text-xl font-bold text-foreground">{formatPrice(salesData.totalRevenue)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Orders</p>
                      <p className="text-xl font-bold text-foreground">{salesData.orderCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Avg Order Value</p>
                      <p className="text-xl font-bold text-foreground">{formatPrice(salesData.avgOrderValue)}</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={salesData.revenueByDay}>
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => { const d = new Date(v); return `${d.getDate()}/${d.getMonth() + 1}` }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `PKR ${(v / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
                      <Line type="monotone" dataKey="revenue" stroke="#C2185B" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </>
              )}
            </CardContent>
          </Card>

          {/* Section 2: Products */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Best Sellers</CardTitle>
                <Button variant="outline" size="sm" onClick={() => exportCSV(bestSellers, 'best-sellers')}>
                  <Download className="h-3.5 w-3.5 mr-1" /> CSV
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                        <th className="pb-2 pr-3">Product</th>
                        <th className="pb-2 pr-3">Units</th>
                        <th className="pb-2">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bestSellers.map((p) => (
                        <tr key={p.id} className="border-b last:border-0">
                          <td className="flex items-center gap-2 py-2 pr-3">
                            {p.image
                              ? <img src={p.image} alt={p.name} className="w-8 h-8 rounded object-cover shrink-0" />
                              : <div className="w-8 h-8 rounded bg-muted shrink-0" />
                            }
                            <span className="font-medium truncate max-w-[150px]">{p.name}</span>
                          </td>
                          <td className="py-2 pr-3 text-muted-foreground">{p.salesCount}</td>
                          <td className="py-2 font-medium">{formatPrice(p.revenue)}</td>
                        </tr>
                      ))}
                      {bestSellers.length === 0 && (
                        <tr><td colSpan={3} className="py-6 text-center text-sm text-muted-foreground">No data</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Worst Performers</CardTitle>
                <Button variant="outline" size="sm" onClick={() => exportCSV(worstPerformers, 'worst-performers')}>
                  <Download className="h-3.5 w-3.5 mr-1" /> CSV
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                        <th className="pb-2 pr-3">Product</th>
                        <th className="pb-2 pr-3">Sold</th>
                        <th className="pb-2">Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {worstPerformers.map((p) => (
                        <tr key={p.id} className="border-b last:border-0">
                          <td className="flex items-center gap-2 py-2 pr-3">
                            {p.image
                              ? <img src={p.image} alt={p.name} className="w-8 h-8 rounded object-cover shrink-0" />
                              : <div className="w-8 h-8 rounded bg-muted shrink-0" />
                            }
                            <span className="font-medium truncate max-w-[150px]">{p.name}</span>
                          </td>
                          <td className="py-2 pr-3 text-muted-foreground">{p.salesCount}</td>
                          <td className="py-2 text-muted-foreground">{p.stock}</td>
                        </tr>
                      ))}
                      {worstPerformers.length === 0 && (
                        <tr><td colSpan={3} className="py-6 text-center text-sm text-muted-foreground">No data</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Section 3: Customers */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Customers</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportCSV(customers, 'customers')}>
                <Download className="h-3.5 w-3.5 mr-1" /> CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 lg:grid-cols-3">
                <div>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={customerPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ value }) => value}>
                        {customerPie.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                        <th className="pb-2 pr-3">Customer</th>
                        <th className="pb-2 pr-3">Orders</th>
                        <th className="pb-2 pr-3">Total Spent</th>
                        <th className="pb-2">Last Order</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.slice(0, 10).map((c) => (
                        <tr key={c.id} className="border-b last:border-0">
                          <td className="py-2 pr-3">
                            <div>
                              <p className="font-medium">{c.name}</p>
                              <p className="text-xs text-muted-foreground">{c.email}</p>
                            </div>
                          </td>
                          <td className="py-2 pr-3 text-muted-foreground">{c.orderCount}</td>
                          <td className="py-2 pr-3 font-medium">{formatPrice(c.totalSpent)}</td>
                          <td className="py-2 text-muted-foreground text-xs">
                            {c.lastOrderDate ? formatDate(c.lastOrderDate) : '—'}
                          </td>
                        </tr>
                      ))}
                      {customers.length === 0 && (
                        <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No customer data</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Abandoned Carts */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Abandoned Carts</CardTitle>
              <Button variant="outline" size="sm" onClick={() => exportCSV(abandonedCarts, 'abandoned-carts')}>
                <Download className="h-3.5 w-3.5 mr-1" /> CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                      <th className="pb-2 pr-3">Customer</th>
                      <th className="pb-2 pr-3">Items</th>
                      <th className="pb-2 pr-3">Cart Value</th>
                      <th className="pb-2 pr-3">Date</th>
                      <th className="pb-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {abandonedCarts.map((cart) => (
                      <tr key={cart.id} className="border-b last:border-0">
                        <td className="py-2 pr-3">
                          <span className="text-sm">{cart.email ?? 'Guest'}</span>
                        </td>
                        <td className="py-2 pr-3 text-muted-foreground">{cart.itemCount}</td>
                        <td className="py-2 pr-3 font-medium">{formatPrice(cart.cartValue)}</td>
                        <td className="py-2 pr-3 text-muted-foreground text-xs">{formatDate(cart.createdAt)}</td>
                        <td className="py-2">
                          {cart.email && (
                            <Button variant="outline" size="sm" className="h-7 text-xs">
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              Send Recovery
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {abandonedCarts.length === 0 && (
                      <tr><td colSpan={5} className="py-6 text-center text-sm text-muted-foreground">No abandoned carts found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
