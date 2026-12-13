import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import PublicHotelTopBar from "@/features/public-hotels/components/PublicHotelTopBar";

type CustomerLayoutProps = {
  children: ReactNode;
};

/**
 * Lightweight layout for the customer area. Deliberately outside the
 * protected `(index)` dashboard layout (which is shaped for admin/partner
 * tooling); the Proxy guards `/customer` for CUSTOMER users only.
 */
export default async function CustomerLayout({ children }: CustomerLayoutProps) {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-svh flex-col bg-white dark:bg-[#14181f]">
      <PublicHotelTopBar showCustomerNav />

      <main className="min-w-0 flex-1">{children}</main>

      <footer className="bg-[#003580] px-4 py-5 text-center text-xs text-white/80">
        {t("footer.copyright", { year: new Date().getFullYear() })}
      </footer>
    </div>
  );
}
