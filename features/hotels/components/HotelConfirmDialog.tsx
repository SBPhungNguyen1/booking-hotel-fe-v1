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

interface HotelConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  isLoading?: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
}

export default function HotelConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
  title,
  description,
  confirmLabel,
  destructive = false,
}: HotelConfirmDialogProps) {
  const t = useTranslations("common.actions");

  const handleConfirm = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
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
          <AlertDialogTitle className="text-[#003580] dark:text-white">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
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
            className={
              destructive
                ? "rounded-[3px] bg-[#d4111e] text-white hover:bg-[#a80d18]"
                : "rounded-[3px] bg-[#0071c2] text-white hover:bg-[#005999]"
            }
          >
            {isLoading ? t("loading") : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
