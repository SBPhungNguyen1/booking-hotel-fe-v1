"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { UserRound } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ErrorInput from "@/components/ErrorInput";

import useUser from "@/features/users/hooks/use-user";
import type { UserQuery } from "@/features/users/types/user.type";
import type { FieldError } from "react-hook-form";

export interface PartnerOwnerOption {
  id: string;
  full_name: string;
  email: string;
}

interface PartnerOwnerSelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: FieldError;
  currentOwner?: PartnerOwnerOption;
}

const userQuery: UserQuery = {
  page: 1,
  limit: 100,
  sort_by: "full_name",
  sort_order: "ASC",
};

export default function PartnerOwnerSelect({
  value,
  onChange,
  error,
  currentOwner,
}: PartnerOwnerSelectProps) {
  const t = useTranslations("index");

  const { useUserList } = useUser();
  const { data, isLoading, isError } = useUserList(userQuery);

  const options = useMemo<PartnerOwnerOption[]>(() => {
    const users = data?.data?.items ?? [];
    const mapped = users.map((user) => ({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
    }));

    if (currentOwner && !mapped.some((user) => user.id === currentOwner.id)) {
      return [currentOwner, ...mapped];
    }

    return mapped;
  }, [data, currentOwner]);

  const items = options.map((option) => ({
    value: option.id,
    label: `${option.full_name} — ${option.email}`,
  }));

  return (
    <div className="space-y-1.5">
      <Label htmlFor="partner-user">{t("partner_form.owner")}</Label>

      <Select
        id="partner-user"
        value={value || null}
        items={items}
        onValueChange={(nextValue) => onChange(nextValue ?? "")}
        disabled={isLoading || options.length === 0}
      >
        <SelectTrigger aria-label={t("partner_form.owner")}>
          <SelectValue placeholder={t("partner_form.select_user")} />
        </SelectTrigger>

        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <span className="flex min-w-0 flex-col items-start">
                <span className="truncate font-medium">
                  {option.full_name}
                </span>
                <span className="truncate text-xs text-[#595959] dark:text-gray-400">
                  {option.email}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <p className="flex items-center gap-1.5 text-xs text-[#595959] dark:text-gray-400">
        <UserRound className="h-3.5 w-3.5" />
        {t("partner_form.owner_hint")}
      </p>

      {isLoading && (
        <p className="text-xs text-[#595959] dark:text-gray-400">
          {t("partner_form.loading_users")}
        </p>
      )}

      {isError && (
        <p className="text-xs font-medium text-destructive">
          {t("partner_form.load_users_error")}
        </p>
      )}

      {!isLoading && !isError && options.length === 0 && (
        <p className="text-xs font-medium text-destructive">
          {t("partner_form.no_users")}
        </p>
      )}

      <ErrorInput inputError={error} />
    </div>
  );
}
