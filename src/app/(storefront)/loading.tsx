import { Skeleton } from '@/components/ui/skeleton'

export default function StorefrontLoading() {
  return (
    <div>
      <Skeleton className="h-[60vh] w-full rounded-none" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-center justify-center gap-8 py-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card">
              <Skeleton className="aspect-square w-full rounded-t-lg" />
              <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
