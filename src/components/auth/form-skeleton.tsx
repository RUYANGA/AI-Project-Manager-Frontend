import { Skeleton } from "@/components/ui/skeleton"

export function FormSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <div className="space-y-6" aria-busy>
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-full" />
        </div>
      ))}
      <Skeleton className="h-9 w-full" />
    </div>
  )
}
