import { Skeleton } from "@/components/ui/skeleton";

interface PublicRoomListSkeletonProps {
  count?: number;
}

export default function PublicRoomListSkeleton({
  count = 6,
}: PublicRoomListSkeletonProps) {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-md border border-[#e7e7e7] bg-white dark:border-white/10 dark:bg-[#1c1f26]"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />

          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex items-end justify-between border-t border-[#e7e7e7] pt-3 dark:border-white/10">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
