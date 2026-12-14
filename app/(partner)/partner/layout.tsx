import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { PartnerSidebar } from "@/components/layout/PartnerSidebar";
import { PartnerHeader } from "@/components/layout/PartnerHeader";

type PartnerLayoutProps = {
  children: ReactNode;
};

export default function PartnerLayout({ children }: PartnerLayoutProps) {
  return (
    <SidebarProvider defaultOpen>
      <PartnerSidebar />

      <SidebarInset className="min-h-svh min-w-0">
        <PartnerHeader />

        <main className="flex min-h-0 flex-1 flex-col p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}