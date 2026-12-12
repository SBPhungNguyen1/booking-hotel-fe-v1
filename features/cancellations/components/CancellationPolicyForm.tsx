"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Plus, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useCancellation from "../hooks/use-cancellation";
import {
  CancellationPolicyCreateSchema,
  type CancellationPolicyCreateFormValues,
  type CancellationPolicyItem,
} from "../types/cancellation.type";
import { createCancellationPolicyErrorMap } from "../utils/cancellation-validation";

const CANCELLATION_POLICIES_URI = "/admin/cancellation-policies";

interface CancellationPolicyFormProps {
  policy?: CancellationPolicyItem;
}

const buildDefaultValues = (
  policy?: CancellationPolicyItem
): CancellationPolicyCreateFormValues => {
  if (policy) {
    return {
      name: policy.name,
      description: policy.description,
      is_active: policy.is_active,
      rules:
        policy.rules?.length > 0
          ? [...policy.rules]
              .sort((a, b) => a.display_order - b.display_order)
              .map((rule) => ({
                hours_before_checkin: rule.hours_before_checkin,
                refund_percentage: Number(rule.refund_percentage),
                display_order: rule.display_order,
              }))
          : [
              {
                hours_before_checkin: 0,
                refund_percentage: 100,
                display_order: 1,
              },
            ],
    };
  }

  return {
    name: "",
    description: "",
    is_active: false,
    rules: [
      {
        hours_before_checkin: 0,
        refund_percentage: 100,
        display_order: 1,
      },
    ],
  };
};

export default function CancellationPolicyForm({
  policy,
}: CancellationPolicyFormProps) {
  const t = useTranslations("cancellation_policy_form");
  const tc = useTranslations("common");
  const router = useRouter();

  const {
    useCancellationPolicyCreate,
    useCancellationPolicyUpdate,
  } = useCancellation();

  const { mutate: createPolicy, isPending: isCreating } =
    useCancellationPolicyCreate();
  const { mutate: updatePolicy, isPending: isUpdating } =
    useCancellationPolicyUpdate();

  const isEditing = !!policy;
  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CancellationPolicyCreateFormValues>({
    resolver: zodResolver(CancellationPolicyCreateSchema, {
      error: createCancellationPolicyErrorMap(t),
    }),
    defaultValues: buildDefaultValues(policy),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rules",
  });

  const isActive = useWatch({ control, name: "is_active" });

  const onSubmit = (data: CancellationPolicyCreateFormValues) => {
    if (isEditing) {
      updatePolicy(
        { id: policy.id, data },
        {
          onSuccess: () => {
            toast.add({
              type: "success",
              description: t("update.success"),
              priority: "high",
            });

            router.push(`${CANCELLATION_POLICIES_URI}/${policy.id}`);
          },
        }
      );

      return;
    }

    createPolicy(data, {
      onSuccess: (response) => {
        toast.add({
          type: "success",
          description: t("create.success"),
          priority: "high",
        });

        router.push(
          response.data?.id
            ? `${CANCELLATION_POLICIES_URI}/${response.data.id}`
            : CANCELLATION_POLICIES_URI
        );
      },
    });
  };

  const handleAddRule = () => {
    append({
      hours_before_checkin: 0,
      refund_percentage: 100,
      display_order: fields.length + 1,
    });
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Policy information */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <ShieldCheck className="h-5 w-5" />
            {t("information")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="name">{t("name")}</Label>

              <Input
                id="name"
                placeholder={t("placeholders.name")}
                autoComplete="off"
                {...register("name")}
              />

              <ErrorInput inputError={errors.name} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">{t("description")}</Label>

              <Textarea
                id="description"
                rows={4}
                placeholder={t("placeholders.description")}
                {...register("description")}
              />

              <ErrorInput inputError={errors.description} />
            </div>

            <div className="flex items-start gap-3 rounded-[3px] border border-[#e7e7e7] p-3 dark:border-white/10 sm:col-span-2">
              <Checkbox
                id="is_active"
                checked={isActive}
                onCheckedChange={(checked) =>
                  setValue("is_active", checked === true, {
                    shouldDirty: true,
                  })
                }
              />

              <div className="space-y-1">
                <Label htmlFor="is_active" className="cursor-pointer">
                  {t("is_active")}
                </Label>

                <p className="text-xs text-[#595959] dark:text-gray-400">
                  {t("is_active_hint")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rules */}
        <div>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#003580] dark:text-white">
                {t("rules")}
              </h2>

              <p className="mt-1 text-xs text-[#595959] dark:text-gray-400">
                {t("rules_hint")}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleAddRule}
              disabled={isPending}
              className="w-fit border-[#0071c2] text-[#0071c2] hover:bg-[#ebf3ff] hover:text-[#003580]"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("add_rule")}
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-[3px] border border-[#e7e7e7] p-3 dark:border-white/10"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor={`rules.${index}.hours_before_checkin`}>
                      {t("hours_before_checkin")}
                    </Label>

                    <Input
                      id={`rules.${index}.hours_before_checkin`}
                      type="number"
                      min={0}
                      step={1}
                      {...register(`rules.${index}.hours_before_checkin`, {
                        valueAsNumber: true,
                      })}
                    />

                    <ErrorInput
                      inputError={errors.rules?.[index]?.hours_before_checkin}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`rules.${index}.refund_percentage`}>
                      {t("refund_percentage")}
                    </Label>

                    <Input
                      id={`rules.${index}.refund_percentage`}
                      type="number"
                      min={0}
                      max={100}
                      step={0.01}
                      {...register(`rules.${index}.refund_percentage`, {
                        valueAsNumber: true,
                      })}
                    />

                    <ErrorInput
                      inputError={errors.rules?.[index]?.refund_percentage}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`rules.${index}.display_order`}>
                      {t("display_order")}
                    </Label>

                    <Input
                      id={`rules.${index}.display_order`}
                      type="number"
                      min={0}
                      step={1}
                      {...register(`rules.${index}.display_order`, {
                        valueAsNumber: true,
                      })}
                    />

                    <ErrorInput
                      inputError={errors.rules?.[index]?.display_order}
                    />
                  </div>
                </div>

                <div className="mt-3 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={fields.length <= 1 || isPending}
                    onClick={() => remove(index)}
                    className="text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#a80d18]"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t("remove_rule")}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {fields.length <= 1 && (
            <p className="mt-2 flex items-start gap-2 text-xs text-[#595959] dark:text-gray-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {t("last_rule_hint")}
            </p>
          )}

          <div className="mt-2">
            <ErrorInput inputError={errors.rules?.root} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              router.push(
                isEditing
                  ? `${CANCELLATION_POLICIES_URI}/${policy.id}`
                  : CANCELLATION_POLICIES_URI
              )
            }
          >
            {tc("actions.cancel")}
          </Button>

          <Button
            type="submit"
            disabled={isPending}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isPending
              ? isEditing
                ? t("updating")
                : t("creating")
              : isEditing
                ? t("update.submit")
                : t("create.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
