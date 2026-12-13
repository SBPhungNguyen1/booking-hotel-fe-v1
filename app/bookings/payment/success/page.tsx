import { Suspense } from "react";

import PaymentCheckoutSuccessPage from "@/features/payments/components/PaymentCheckoutSuccessPage";
import { Skeleton } from "@/components/ui/skeleton";

// Matches the backend-configured STRIPE_SUCCESS_URL path
// (/bookings/payment/success?session_id={CHECKOUT_SESSION_ID}).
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
      <PaymentCheckoutSuccessPage />
    </Suspense>
  );
}
