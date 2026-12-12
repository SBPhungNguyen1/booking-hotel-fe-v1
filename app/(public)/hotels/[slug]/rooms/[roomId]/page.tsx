import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import PublicRoomDetailPage from "@/features/public-rooms/components/PublicRoomDetailPage";

export default function PublicRoomDetailRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      }
    >
      <PublicRoomDetailPage />
    </Suspense>
  );
}
