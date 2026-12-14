import type { ReactNode } from "react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

type PublicLayoutProps = {
  children: ReactNode;
};

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-white dark:bg-[#14181f]">
      <PublicHeader />

      <main className="min-w-0 flex-1">{children}</main>

      <PublicFooter />
    </div>
  );
}