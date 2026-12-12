import { Suspense } from "react";

import BookingCreatePage from "@/features/bookings/components/BookingCreatePage";
import { Skeleton } from "@/components/ui/skeleton";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <BookingCreatePage />
    </Suspense>
  );
}
