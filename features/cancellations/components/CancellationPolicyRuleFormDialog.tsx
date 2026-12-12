"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import {
  CancellationPolicyRuleCreateSchema,
  type CancellationPolicyRule,
  type CancellationPolicyRuleCreateFormValues,
} from "../types/cancellation.type";
import { createCancellationRuleErrorMap } from "../utils/cancellation-validation";

const RULE_FORM_ID = "cancellation-rule-form";

interface CancellationPolicyRuleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  policyId: string;
  rule?: CancellationPolicyRule | null;
  defaultDisplayOrder: number;
}

export default function CancellationPolicyRuleFormDialog({
  open,
  onOpenChange,
  policyId,
  rule,
  defaultDisplayOrder,
}: CancellationPolicyRuleFormDialogProps) {
  const t = useTranslations("cancellation_policy_rules");

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onOpenChange(false);
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg rounded-md">
        <DialogHeader>
          <DialogTitle className="text-[#003580]">
            {rule ? t("form.update_title") : t("form.create_title")}
          </DialogTitle>

          <DialogDescription>
            {rule ? t("form.update_subtitle") : t("form.create_subtitle")}
          </DialogDescription>
        </DialogHeader>

        <CancellationRuleForm
          key={`${rule?.id ?? "new"}-${open ? "open" : "closed"}`}
          policyId={policyId}
          rule={rule}
          defaultDisplayOrder={defaultDisplayOrder}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

interface CancellationRuleFormProps {
  policyId: string;
  rule?: CancellationPolicyRule | null;
  defaultDisplayOrder: number;
  onSaved: () => void;
}

function CancellationRuleForm({
  policyId,
  rule,
  defaultDisplayOrder,
  onSaved,
}: CancellationRuleFormProps) {
  const t = useTranslations("cancellation_policy_rules");
  const tc = useTranslations("common");

  const { useCancellationRuleCreate, useCancellationRuleUpdate } =
    useCancellation();

  const { mutate: createRule, isPending: isCreating } =
    useCancellationRuleCreate();
  const { mutate: updateRule, isPending: isUpdating } =
    useCancellationRuleUpdate();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CancellationPolicyRuleCreateFormValues>({
    resolver: zodResolver(CancellationPolicyRuleCreateSchema, {
      error: createCancellationRuleErrorMap(t),
    }),
    defaultValues: rule
      ? {
          hours_before_checkin: rule.hours_before_checkin,
          refund_percentage: Number(rule.refund_percentage),
          display_order: rule.display_order,
        }
      : {
          hours_before_checkin: 0,
          refund_percentage: 100,
          display_order: defaultDisplayOrder,
        },
  });

  const onSubmit = (data: CancellationPolicyRuleCreateFormValues) => {
    if (rule) {
      updateRule(
        { policyId, id: rule.id, data },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              description: t("form.update_success"),
              priority: "high",
            });

            onSaved();
          },
        }
      );

      return;
    }

    createRule(
      { policyId, data },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            description: t("form.create_success"),
            priority: "high",
          });

          onSaved();
        },
      }
    );
  };

  return (
    <form
      id={RULE_FORM_ID}
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="rule-hours">{t("hours_before_checkin")}</Label>

        <Input
          id="rule-hours"
          type="number"
          min={0}
          step={1}
          disabled={isPending}
          {...register("hours_before_checkin", { valueAsNumber: true })}
        />

        <ErrorInput inputError={errors.hours_before_checkin} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rule-refund">{t("refund_percentage")}</Label>

        <Input
          id="rule-refund"
          type="number"
          min={0}
          max={100}
          step={0.01}
          disabled={isPending}
          {...register("refund_percentage", { valueAsNumber: true })}
        />

        <ErrorInput inputError={errors.refund_percentage} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rule-order">{t("display_order")}</Label>

        <Input
          id="rule-order"
          type="number"
          min={0}
          step={1}
          disabled={isPending}
          {...register("display_order", { valueAsNumber: true })}
        />

        <ErrorInput inputError={errors.display_order} />
      </div>

      <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onSaved}
        >
          {tc("actions.cancel")}
        </Button>

        <Button
          type="submit"
          form={RULE_FORM_ID}
          disabled={isPending}
          className="bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          {isPending
            ? t("form.saving")
            : rule
              ? t("form.update_submit")
              : t("form.create_submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
