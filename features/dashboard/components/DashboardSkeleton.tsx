import { Skeleton } from "@/components/ui/skeleton";

/**
 * Page-level skeleton approximating the dashboard layout: title, filter
 * bar, KPI cards, chart area and recent activity list.
 */
export default function DashboardSkeleton() {
  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
          <Skeleton key={item} className="h-24 w-full" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>

      <Skeleton className="h-48 w-full" />
    </div>
  );
}
