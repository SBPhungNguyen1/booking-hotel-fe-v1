import { Suspense } from "react";

import PublicHotelListPage from "@/features/public-hotels/components/PublicHotelListPage";
import PublicHotelListSkeleton from "@/features/public-hotels/components/PublicHotelListSkeleton";

export default function PublicHotelsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
          <PublicHotelListSkeleton />
        </div>
      }
    >
      <PublicHotelListPage />
    </Suspense>
  );
}
