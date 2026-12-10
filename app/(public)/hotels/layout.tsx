import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import PublicHotelTopBar from "@/features/public-hotels/components/PublicHotelTopBar";

type PublicHotelsLayoutProps = {
  children: ReactNode;
};

/**
 * Public layout for hotel discovery. Deliberately outside the protected
 * `(index)` dashboard layout and outside the proxy matcher (/admin,
 * /partner), so guests and signed-in users can both browse freely.
 */
export default async function PublicHotelsLayout({
  children,
}: PublicHotelsLayoutProps) {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-svh flex-col bg-white dark:bg-[#14181f]">
      <PublicHotelTopBar />

      <main className="min-w-0 flex-1">{children}</main>

      <footer className="bg-[#003580] px-4 py-5 text-center text-xs text-white/80">
        {t("footer.copyright", { year: new Date().getFullYear() })}
      </footer>
    </div>
  );
}
