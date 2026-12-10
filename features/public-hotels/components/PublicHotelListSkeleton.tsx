import { Skeleton } from "@/components/ui/skeleton";

export default function PublicHotelListSkeleton({
  count = 5,
}: {
  count?: number;
}) {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-4 rounded-md border border-[#e7e7e7] bg-white p-4 sm:flex-row dark:border-white/10 dark:bg-[#1c1f26]"
        >
          <Skeleton className="aspect-[16/10] w-full shrink-0 sm:aspect-auto sm:h-44 sm:w-60 lg:w-72" />
          <div className="min-w-0 flex-1 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex justify-between pt-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
