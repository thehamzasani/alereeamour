export default function AnalyticsLoading() {
  return (
    <div className="p-6 space-y-6">
      <div className="h-8 w-48 bg-muted rounded animate-pulse" />
      <div className="h-4 w-64 bg-muted rounded animate-pulse" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-64 w-full bg-muted rounded animate-pulse" />
      ))}
    </div>
  )
}
