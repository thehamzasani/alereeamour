'use client'

import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { formatPrice } from '@/lib/utils'

interface StatsData {
  revenueByDay: { date: string; revenue: number }[]
  ordersByStatus: { status: string; count: number }[]
  topProducts: { id: string; name: string; image: string | null; salesCount: number; revenue: number }[]
  revenueByPaymentMethod: { method: string; total: number }[]
}

const STATUS_COLORS: Record<string, string> = {
  PENDING_PAYMENT: '#F59E0B',
  PAID: '#3B82F6',
  COD_PENDING: '#F59E0B',
  PROCESSING: '#8B5CF6',
  SHIPPED: '#6366F1',
  DELIVERED: '#4CAF82',
  CANCELLED: '#EF4444',
  REFUNDED: '#F97316',
}

export default function DashboardCharts() {
  const { data, isLoading } = useQuery<{ success: boolean; data: StatsData }>({
    queryKey: ['admin-stats'],
    queryFn: () => fetch('/api/admin/stats').then((r) => r.json()),
    refetchInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <Skeleton className="mb-4 h-5 w-32" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="rounded-xl border bg-card p-5">
          <Skeleton className="mb-4 h-5 w-32" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  const stats = data?.data
  if (!stats) return null

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Revenue Bar Chart */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-4 font-display text-base font-semibold text-foreground">
          Revenue (Last 14 Days)
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={stats.revenueByDay}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              tickFormatter={(v: string) => {
                const d = new Date(v)
                return `${d.getDate()}/${d.getMonth() + 1}`
              }}
            />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `PKR ${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(value: number) => [formatPrice(value), 'Revenue']} />
            <Bar dataKey="revenue" fill="#C2185B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Orders Pie Chart */}
      <div className="rounded-xl border bg-card p-5">
        <h3 className="mb-4 font-display text-base font-semibold text-foreground">
          Orders by Status (This Month)
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={stats.ordersByStatus}
              dataKey="count"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={({ count }: { status: string; count: number }) =>
                `${count}`
              }
            >
              {stats.ordersByStatus.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={STATUS_COLORS[entry.status!] ?? '#6B7280'}
                />
              ))}
            </Pie>
            <Tooltip formatter={(_: unknown, name: string) => [name.replace(/_/g, ' ')]} />
            <Legend
              formatter={(value: string) => value.replace(/_/g, ' ')}
              wrapperStyle={{ fontSize: 11 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Top Products */}
      <div className="rounded-xl border bg-card p-5 lg:col-span-2">
        <h3 className="mb-4 font-display text-base font-semibold text-foreground">
          Top 5 Products
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                <th className="pb-2 pr-4">Product</th>
                <th className="pb-2 pr-4">Units Sold</th>
                <th className="pb-2">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {stats.topProducts.map((product) => (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="flex items-center gap-3 py-2.5 pr-4">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded bg-muted">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                          N/A
                        </div>
                      )}
                    </div>
                    <span className="font-medium text-foreground">{product.name}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-muted-foreground">{product.salesCount}</td>
                  <td className="py-2.5 font-medium text-foreground">
                    {formatPrice(product.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
