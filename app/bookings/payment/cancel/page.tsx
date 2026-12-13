import { Suspense } from "react";

import PaymentCheckoutCancelPage from "@/features/payments/components/PaymentCheckoutCancelPage";
import { Skeleton } from "@/components/ui/skeleton";

// Matches the backend-configured STRIPE_CANCEL_URL path
// (/bookings/payment/cancel).
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-10">
          <Skeleton className="mx-auto h-14 w-14 rounded-full" />
          <Skeleton className="mx-auto h-8 w-72 max-w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <PaymentCheckoutCancelPage />
    </Suspense>
  );
}
