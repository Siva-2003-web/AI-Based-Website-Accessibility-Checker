interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
}

export function SkeletonLine({ width = 'w-full' }: { width?: string }) {
  return <Skeleton className={`h-4 ${width}`} />
}

export function SkeletonCard() {
  return (
    <div className="border border-slate-200 rounded-lg p-4">
      <div className="space-y-2">
        <SkeletonLine width="w-2/3" />
        <SkeletonLine width="w-1/2" />
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="h-6" />
          <Skeleton className="h-6" />
          <Skeleton className="h-6" />
        </div>
      </div>
    </div>
  )
}
