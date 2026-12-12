"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table/DataTable";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import type { CancellationPolicyItem } from "../types/cancellation.type";
import { getCancellationPolicyColumns } from "./columns";
import CancellationPolicyActivateDialog from "./CancellationPolicyActivateDialog";

const CANCELLATION_POLICIES_URI = "/admin/cancellation-policies";

export default function CancellationPolicyPage() {
  const t = useTranslations("cancellation_policy_list");
  const tc = useTranslations("common");
  const router = useRouter();

  const { useCancellationPolicyList, useCancellationPolicyDelete } =
    useCancellation();

  const { data, isLoading, isFetching, isError, refetch } =
    useCancellationPolicyList();

  const { mutateAsync: deletePolicy, isPending: isDeleting } =
    useCancellationPolicyDelete();

  const [deleteTarget, setDeleteTarget] =
    useState<CancellationPolicyItem | null>(null);
  const [activateTarget, setActivateTarget] =
    useState<CancellationPolicyItem | null>(null);

  // The list endpoint is explicitly not paginated.
  const rows = data?.data?.items ?? [];

  const columns = useMemo(
    () =>
      getCancellationPolicyColumns({
        t: tc,
        tList: t,
        onView: (policy) =>
          router.push(`${CANCELLATION_POLICIES_URI}/${policy.id}`),
        onEdit: (policy) =>
          router.push(`${CANCELLATION_POLICIES_URI}/${policy.id}/edit`),
        onActivate: setActivateTarget,
        onDelete: setDeleteTarget,
      }),
    [t, tc, router]
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deletePolicy(deleteTarget.id);

      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });

      setDeleteTarget(null);
    } catch {
      // The mutation already surfaces the backend error through the toast.
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("subtitle")}
        </p>
      </div>

      {isError && (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>
        </div>
      )}

      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<CancellationPolicyItem>
          columns={columns}
          data={rows}
          uri={CANCELLATION_POLICIES_URI}
          page={1}
          limit={Math.max(rows.length, 10)}
          total={rows.length}
          onPageChange={() => undefined}
          onLimitChange={() => undefined}
          loading={isLoading || isFetching}
          allowAdd
          allowDelete={false}
        />
      </div>

      <CancellationPolicyActivateDialog
        policy={activateTarget}
        onOpenChange={(open) => {
          if (!open) setActivateTarget(null);
        }}
      />

      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={
          deleteTarget
            ? t("delete_description", { name: deleteTarget.name })
            : t("delete_description", { name: "" })
        }
      />
    </div>
  );
}
