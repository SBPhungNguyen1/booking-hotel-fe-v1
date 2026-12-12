import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import PublicRoomListPage from "@/features/public-rooms/components/PublicRoomListPage";

export default function PublicRoomsRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-9 w-2/3" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            <Skeleton className="hidden h-96 w-full lg:block" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Skeleton className="aspect-[16/10] w-full" />
              <Skeleton className="aspect-[16/10] w-full" />
              <Skeleton className="aspect-[16/10] w-full" />
            </div>
          </div>
        </div>
      }
    >
      <PublicRoomListPage />
    </Suspense>
  );
}
