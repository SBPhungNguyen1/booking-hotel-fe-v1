"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Inbox,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import type { CancellationPolicyRule } from "../types/cancellation.type";
import {
  formatCancellationDateTime,
  formatRefundPercentage,
  sortCancellationRules,
} from "../utils/cancellation-format";
import { extractCancellationRules } from "../utils/cancellation-response";
import CancellationPolicyRuleFormDialog from "./CancellationPolicyRuleFormDialog";

interface CancellationPolicyRuleListProps {
  policyId: string;
}

export default function CancellationPolicyRuleList({
  policyId,
}: CancellationPolicyRuleListProps) {
  const t = useTranslations("cancellation_policy_rules");
  const tc = useTranslations("common");

  const { useCancellationPolicyRules, useCancellationRuleDelete } =
    useCancellation();

  const {
    data: rulesResponse,
    isLoading,
    isError,
    refetch,
  } = useCancellationPolicyRules(policyId);

  const { mutateAsync: deleteRule, isPending: isDeleting } =
    useCancellationRuleDelete();

  const [formOpen, setFormOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<CancellationPolicyRule | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] =
    useState<CancellationPolicyRule | null>(null);

  const rules = sortCancellationRules(
    extractCancellationRules(rulesResponse)
  );
  const isLastRule = rules.length <= 1;

  const handleCreate = () => {
    setEditingRule(null);
    setFormOpen(true);
  };

  const handleEdit = (rule: CancellationPolicyRule) => {
    setEditingRule(rule);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteRule({ policyId, id: deleteTarget.id });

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
    <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#003580] dark:text-white">
            {t("title")}
          </h2>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("description")}
          </p>
        </div>

        <Button
          type="button"
          onClick={handleCreate}
          className="w-fit bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("add")}
        </Button>
      </div>

      {isError && (
        <div className="mb-4 flex flex-col gap-3 rounded-[3px] border border-[#f3c2c6] bg-[#fff5f6] p-3 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {t("load_error")}
          </span>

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

      {isLastRule && !isLoading && !isError && (
        <p className="mb-3 rounded-[3px] bg-[#fff8e6] px-3 py-2 text-xs text-[#7a5b00] dark:bg-[#febb02]/10 dark:text-[#ffd873]">
          {t("last_rule_hint")}
        </p>
      )}

      <div className="overflow-hidden rounded-[4px] border border-[#e7e7e7] dark:border-white/10">
        <div className="w-full overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-[#f2f8fd] dark:bg-[#242a36]">
              <TableRow className="border-0 hover:bg-transparent">
                <TableHead className="h-11 px-4 text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100">
                  {t("display_order")}
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100">
                  {t("hours_before_checkin")}
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100">
                  {t("refund_percentage")}
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100">
                  {t("updated_at")}
                </TableHead>
                <TableHead className="h-11 px-4 text-right text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100">
                  {t("actions")}
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="p-4">
                    <Skeleton className="h-24 w-full" />
                  </TableCell>
                </TableRow>
              ) : rules.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-[#595959] dark:text-gray-400">
                      <Inbox className="h-8 w-8" />
                      <span className="text-sm">{t("empty")}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                rules.map((rule) => (
                  <TableRow
                    key={rule.id}
                    className="border-b border-[#e7e7e7] hover:bg-[#f2f8fd] dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <TableCell className="px-4 py-3">
                      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] bg-[#ebf3ff] px-2 text-sm font-bold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                        {rule.display_order}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 text-[#1a1a1a] dark:text-gray-100">
                      {rule.hours_before_checkin}
                    </TableCell>

                    <TableCell className="px-4 py-3 font-semibold text-[#1a1a1a] dark:text-gray-100">
                      {formatRefundPercentage(rule.refund_percentage)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap px-4 py-3 text-[#595959] dark:text-gray-400">
                      {formatCancellationDateTime(rule.updated_at)}
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleEdit(rule)}
                          aria-label={t("edit")}
                          title={t("edit")}
                          className="text-[#0071c2] hover:bg-[#ebf3ff]"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={isLastRule}
                          onClick={() => setDeleteTarget(rule)}
                          aria-label={t("delete")}
                          title={isLastRule ? t("last_rule_hint") : t("delete")}
                          className="text-[#d4111e] hover:bg-[#fde8ea] disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <CancellationPolicyRuleFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        policyId={policyId}
        rule={editingRule}
        defaultDisplayOrder={rules.length + 1}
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
            ? t("delete_description", {
                hours: deleteTarget.hours_before_checkin,
                refund: formatRefundPercentage(deleteTarget.refund_percentage),
              })
            : t("delete_description", { hours: 0, refund: "" })
        }
      />
    </section>
  );
}
