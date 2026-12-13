import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

type DashboardErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export default function DashboardErrorState({
  message,
  onRetry,
}: DashboardErrorStateProps) {
  const tCommon = useTranslations("common");

  return (
    <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
      >
        <RefreshCw className="mr-2 h-4 w-4" />
        {tCommon("actions.retry")}
      </Button>
    </div>
  );
}
