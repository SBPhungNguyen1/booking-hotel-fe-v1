"use client";

import { useTranslations } from "next-intl";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import type { CancellationPolicyItem } from "../types/cancellation.type";

interface CancellationPolicyActivateDialogProps {
  policy: CancellationPolicyItem | null;
  onOpenChange: (open: boolean) => void;
  onActivated?: () => void;
}

export default function CancellationPolicyActivateDialog({
  policy,
  onOpenChange,
  onActivated,
}: CancellationPolicyActivateDialogProps) {
  const t = useTranslations("cancellation_policy_list");

  const { useCancellationPolicyActivate } = useCancellation();
  const { mutateAsync: activatePolicy, isPending } =
    useCancellationPolicyActivate();

  const handleConfirm = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();

    if (!policy) return;

    try {
      await activatePolicy(policy.id);

      toast.add({
        type: "success",
        description: t("activate_success"),
        priority: "high",
      });

      onActivated?.();
      onOpenChange(false);
    } catch {
      // The mutation already surfaces the backend error through the toast.
    }
  };

  return (
    <AlertDialog
      open={!!policy}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isPending) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#003580]">
            {t("activate_title")}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {policy
              ? t("activate_description", { name: policy.name })
              : t("activate_description", { name: "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row">
          <AlertDialogCancel
            disabled={isPending}
            className="rounded-[3px] border-[#0071c2] text-[#0071c2]"
          >
            {t("activate_cancel")}
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isPending}
            className="rounded-[3px] bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isPending ? t("activating") : t("activate_confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
