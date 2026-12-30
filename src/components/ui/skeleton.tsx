import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

/**
 * Full-page skeleton for dashboard sections — mimics the SectionShell
 * header + card grid layout so the loading state matches the real page
 * structure and avoids jarring layout shifts on data load.
 */
export function SectionSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-3.5 w-52" />
        </div>
      </div>

      {/* KPI strip */}
      <div className="flex gap-8">
        {[80, 64, 96].map((w, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-16" />
            <Skeleton className={`h-3 w-${w === 80 ? "20" : w === 64 ? "16" : "24"}`} />
          </div>
        ))}
      </div>

      {/* Main card grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full" />
        ))}
      </div>

      {/* Wide bottom card */}
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
