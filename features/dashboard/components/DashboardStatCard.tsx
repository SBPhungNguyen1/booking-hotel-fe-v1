import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardStatCardProps = {
  title: string;
  value: ReactNode;
  icon?: LucideIcon;
  hint?: string;
  className?: string;
};

export default function DashboardStatCard({
  title,
  value,
  icon: Icon,
  hint,
  className,
}: DashboardStatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#595959] dark:text-gray-400">
          {title}
        </span>
        {Icon ? <Icon className="h-4 w-4 shrink-0 text-[#0071c2]" /> : null}
      </div>
      <span className="text-2xl font-bold text-[#003580] dark:text-gray-50">
        {value}
      </span>
      {hint ? (
        <span className="text-xs text-[#595959] dark:text-gray-400">{hint}</span>
      ) : null}
    </div>
  );
}
