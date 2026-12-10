import { Suspense } from "react";

import PublicHotelDetailPage from "@/features/public-hotels/components/PublicHotelDetailPage";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicHotelDetailRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="aspect-[16/9] w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      }
    >
      <PublicHotelDetailPage />
    </Suspense>
  );
}
