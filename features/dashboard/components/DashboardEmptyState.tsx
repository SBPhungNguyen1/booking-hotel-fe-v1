import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardEmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export default function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: DashboardEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-md border border-dashed border-[#d1d9e6] px-6 py-14 text-center dark:border-white/15",
        className
      )}
    >
      {Icon ? (
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
          <Icon className="h-7 w-7" />
        </span>
      ) : null}
      <h3 className="text-base font-semibold text-[#003580] dark:text-white">
        {title}
      </h3>
      {description ? (
        <p className="max-w-md text-sm text-[#595959] dark:text-gray-400">
          {description}
        </p>
      ) : null}
      {action}
    </div>
  );
}
