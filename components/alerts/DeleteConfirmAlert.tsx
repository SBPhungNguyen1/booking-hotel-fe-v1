"use client";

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
import { useTranslations } from "next-intl";

interface DeleteConfirmAlertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
  title?: string;
  description?: string;
}

export default function DeleteConfirmAlert({
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
  title,
  description,
}: DeleteConfirmAlertProps) {
  const t = useTranslations("common.delete");

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    void onConfirm();
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isLoading) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#003580]">
            {title ?? t("title")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {description ?? t("description")}
          </AlertDialogDescription>{" "}
        </AlertDialogHeader>

        <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row">
          <AlertDialogCancel
            disabled={isLoading}
            className="rounded-[3px] border-[#0071c2] text-[#0071c2]"
          >
            {t("cancel")}
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isLoading}
            className="rounded-[3px] bg-[#d4111e] text-white hover:bg-[#a80d18]"
          >
            {isLoading ? t("loading") : t("confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
