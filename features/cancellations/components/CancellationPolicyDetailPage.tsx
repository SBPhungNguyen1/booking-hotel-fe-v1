"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileText,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import {
  formatCancellationDateTime,
  formatRefundPercentage,
  sortCancellationRules,
} from "../utils/cancellation-format";
import { extractCancellationPolicy } from "../utils/cancellation-response";
import CancellationPolicyActivateDialog from "./CancellationPolicyActivateDialog";
import CancellationPolicyRuleList from "./CancellationPolicyRuleList";

const CANCELLATION_POLICIES_URI = "/admin/cancellation-policies";

interface DetailFieldProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}

function DetailField({ icon, label, value }: DetailFieldProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
        {icon}
      </div>

      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-[#595959] dark:text-gray-400">
          {label}
        </dt>
        <dd className="mt-1 break-words text-sm font-medium text-[#1a1a1a] dark:text-gray-100">
          {value}
        </dd>
      </div>
    </div>
  );
}

export default function CancellationPolicyDetailPage() {
  const t = useTranslations("cancellation_policy_detail");
  const tc = useTranslations("common");
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const policyId = params.id;

  const { useCancellationPolicyDetail, useCancellationPolicyDelete } =
    useCancellation();

  const {
    data: policyResponse,
    isLoading,
    isError,
    refetch,
  } = useCancellationPolicyDetail(policyId);

  const { mutateAsync: deletePolicy, isPending: isDeleting } =
    useCancellationPolicyDelete();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activateOpen, setActivateOpen] = useState(false);

  const policy = extractCancellationPolicy(policyResponse);
  const rules = sortCancellationRules(policy?.rules ?? []);

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <p className="flex items-center gap-2 text-sm font-medium text-destructive">
          <AlertTriangle className="h-4 w-4" />
          {t("load_error")}
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {tc("actions.retry")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(CANCELLATION_POLICIES_URI)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back_to_policies")}
          </Button>
        </div>
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">{t("not_found")}</p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(CANCELLATION_POLICIES_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back_to_policies")}
        </Button>
      </div>
    );
  }

  const confirmDelete = async () => {
    try {
      await deletePolicy(policy.id);

      toast.add({
        type: "success",
        description: t("delete_success"),
        priority: "high",
      });

      setDeleteOpen(false);
      router.push(CANCELLATION_POLICIES_URI);
    } catch {
      // The mutation already surfaces the backend error through the toast.
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(CANCELLATION_POLICIES_URI)}
            className="shrink-0"
            aria-label={t("back_to_policies")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {policy.name}
              </h1>

              {policy.is_active ? (
                <Badge className="rounded-[3px] bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {tc("status.active")}
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="rounded-[3px] bg-[#f0f0f0] px-2 py-0.5 text-xs font-semibold text-[#595959] dark:bg-white/10 dark:text-gray-300"
                >
                  {tc("status.inactive")}
                </Badge>
              )}
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!policy.is_active && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setActivateOpen(true)}
              className="border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {t("activate")}
            </Button>
          )}

          <Button
            type="button"
            onClick={() =>
              router.push(`${CANCELLATION_POLICIES_URI}/${policy.id}/edit`)
            }
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            <Pencil className="mr-2 h-4 w-4" />
            {t("edit")}
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={() => setDeleteOpen(true)}
            className="border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#a80d18]"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {tc("actions.delete")}
          </Button>
        </div>
      </div>

      {/* Policy information */}
      <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
          <ShieldCheck className="h-5 w-5" />
          {t("information")}
        </h2>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
          <DetailField
            icon={<FileText className="h-4 w-4" />}
            label={t("description")}
            value={policy.description}
          />

          <DetailField
            icon={<CheckCircle2 className="h-4 w-4" />}
            label={t("status")}
            value={
              policy.is_active ? tc("status.active") : tc("status.inactive")
            }
          />

          <DetailField
            icon={<CalendarDays className="h-4 w-4" />}
            label={t("created_at")}
            value={formatCancellationDateTime(policy.created_at)}
          />

          <DetailField
            icon={<CalendarDays className="h-4 w-4" />}
            label={t("updated_at")}
            value={formatCancellationDateTime(policy.updated_at)}
          />
        </dl>

        <div className="mt-6 border-t border-[#e7e7e7] pt-5 dark:border-white/10">
          <h3 className="mb-3 text-sm font-semibold text-[#003580] dark:text-gray-100">
            {t("rules_title")}
          </h3>

          {rules.length === 0 ? (
            <p className="text-sm text-[#595959] dark:text-gray-400">
              {t("no_rules")}
            </p>
          ) : (
            <ul className="space-y-2">
              {rules.map((rule) => (
                <li
                  key={rule.id}
                  className="flex flex-col gap-1.5 rounded-[3px] border border-[#e7e7e7] px-3 py-2.5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm text-[#262626] dark:text-gray-200">
                    {rule.hours_before_checkin <= 0
                      ? t("deadline_zero")
                      : t("deadline", {
                          hours: rule.hours_before_checkin,
                        })}
                  </span>

                  <Badge
                    variant="secondary"
                    className="w-fit rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#003580] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
                  >
                    {t("refund", {
                      percentage: formatRefundPercentage(
                        rule.refund_percentage
                      ),
                    })}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Rule management */}
      <CancellationPolicyRuleList policyId={policy.id} />

      <CancellationPolicyActivateDialog
        policy={activateOpen ? policy : null}
        onOpenChange={(open) => {
          if (!open) setActivateOpen(false);
        }}
        onActivated={() => setActivateOpen(false)}
      />

      <DeleteConfirmAlert
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("delete_title")}
        description={t("delete_description", { name: policy.name })}
      />
    </div>
  );
}
