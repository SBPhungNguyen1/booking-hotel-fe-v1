import type { ReactNode } from "react";

import { CustomerHeader } from "@/components/layout/CustomerHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

type CustomerLayoutProps = {
  children: ReactNode;
};

/**
 * Lightweight layout for the customer area. Deliberately outside the
 * admin/partner portal layouts (which are shaped for their tooling); the
 * Proxy guards `/customer` for CUSTOMER users only.
 */
export default function CustomerLayout({ children }: CustomerLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-white dark:bg-[#14181f]">
      <CustomerHeader />

      <main className="min-w-0 flex-1">{children}</main>

      <PublicFooter />
    </div>
  );
}
