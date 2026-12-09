"use client";

import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  Mail,
  Pencil,
  Phone,
  ReceiptText,
  UserRound,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import usePartner from "../hooks/use-partner";
import { formatDateTime, getInitials } from "../utils/partner-format";

const PARTNERS_URI = "/admin/partners";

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

export default function PartnerDetailPage() {
  const t = useTranslations("index");
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const partnerId = params.id;

  const { usePartnerDetail } = usePartner();
  const { data: partnerResponse, isLoading, isError } =
    usePartnerDetail(partnerId);

  const partner = partnerResponse?.data;

  if (isLoading) {
    return (
      <div className="w-full min-w-0 space-y-5 p-3">
        <Skeleton className="h-10 w-64" />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("partner_detail.load_error")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(PARTNERS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("partner_detail.back_to_partners")}
        </Button>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm font-medium text-destructive">
          {t("partner_detail.not_found")}
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(PARTNERS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("partner_detail.back_to_partners")}
        </Button>
      </div>
    );
  }

  const owner = partner.user;

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push(PARTNERS_URI)}
            className="shrink-0"
            aria-label={t("partner_detail.back_to_partners")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
                {partner.business_name}
              </h1>

              <Badge
                variant="secondary"
                className="rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
              >
                {partner.tax_code}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
              {t("partner_detail.subtitle")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          onClick={() => router.push(`${PARTNERS_URI}/${partner.id}/edit`)}
          className="w-fit bg-[#0071c2] text-white hover:bg-[#005999]"
        >
          <Pencil className="mr-2 h-4 w-4" />
          {t("partner_detail.edit")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* Business information */}
        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <Building2 className="h-5 w-5" />
            {t("partner_detail.business_information")}
          </h2>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <DetailField
              icon={<Building2 className="h-4 w-4" />}
              label={t("partner_detail.business_name")}
              value={partner.business_name}
            />

            <DetailField
              icon={<ReceiptText className="h-4 w-4" />}
              label={t("partner_detail.tax_code")}
              value={
                <span className="font-mono text-sm">{partner.tax_code}</span>
              }
            />

            <DetailField
              icon={<Mail className="h-4 w-4" />}
              label={t("partner_detail.business_email")}
              value={
                <a
                  href={`mailto:${partner.business_email}`}
                  className="text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {partner.business_email}
                </a>
              }
            />

            <DetailField
              icon={<Phone className="h-4 w-4" />}
              label={t("partner_detail.business_phone")}
              value={
                <a
                  href={`tel:${partner.business_phone}`}
                  className="text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {partner.business_phone}
                </a>
              }
            />

            <DetailField
              icon={<CalendarDays className="h-4 w-4" />}
              label={t("partner_detail.created_at")}
              value={formatDateTime(partner.created_at)}
            />

            <DetailField
              icon={<CalendarDays className="h-4 w-4" />}
              label={t("partner_detail.updated_at")}
              value={formatDateTime(partner.updated_at)}
            />
          </dl>
        </section>

        {/* Owner information */}
        <section className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
            <UserRound className="h-5 w-5" />
            {t("partner_detail.owner_information")}
          </h2>

          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border border-[#e7e7e7] dark:border-white/10">
              <AvatarImage src={owner.avatar_url ?? undefined} alt="" />
              <AvatarFallback className="bg-[#003580] text-lg font-semibold text-white">
                {getInitials(owner.full_name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-base font-semibold text-[#1a1a1a] dark:text-gray-50">
                  {owner.full_name}
                </p>

                {owner.is_email_verified && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-[#0071c2]"
                    aria-label={t("verified")}
                  />
                )}
              </div>

              <p className="mt-1 truncate text-sm text-[#595959] dark:text-gray-400">
                {owner.email}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {owner.is_active ? (
              <Badge className="rounded-[3px] bg-[#e6f4e7] px-2 py-0.5 text-xs font-semibold text-[#008009] hover:bg-[#e6f4e7]">
                {t("active")}
              </Badge>
            ) : (
              <Badge className="rounded-[3px] bg-[#fde8ea] px-2 py-0.5 text-xs font-semibold text-[#d4111e] hover:bg-[#fde8ea]">
                {t("inactive")}
              </Badge>
            )}

            {owner.is_email_verified ? (
              <Badge
                variant="secondary"
                className="rounded-[3px] bg-[#ebf3ff] px-2 py-0.5 text-xs font-semibold text-[#0071c2] hover:bg-[#ebf3ff] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]"
              >
                {t("verified")}
              </Badge>
            ) : (
              <Badge
                variant="secondary"
                className="rounded-[3px] bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 dark:bg-white/10 dark:text-gray-300"
              >
                {t("unverified")}
              </Badge>
            )}
          </div>

          <dl className="mt-5 space-y-5">
            <DetailField
              icon={<Mail className="h-4 w-4" />}
              label={t("partner_detail.email")}
              value={
                <a
                  href={`mailto:${owner.email}`}
                  className="text-[#0071c2] hover:underline dark:text-[#6bb9f0]"
                >
                  {owner.email}
                </a>
              }
            />

            <DetailField
              icon={<Phone className="h-4 w-4" />}
              label={t("partner_detail.phone")}
              value={owner.phone || "—"}
            />

            <DetailField
              icon={<UserRound className="h-4 w-4" />}
              label={t("partner_detail.account_status")}
              value={owner.is_active ? t("active") : t("inactive")}
            />

            <DetailField
              icon={<BadgeCheck className="h-4 w-4" />}
              label={t("partner_detail.email_verification")}
              value={owner.is_email_verified ? t("verified") : t("unverified")}
            />
          </dl>
        </section>
      </div>
    </div>
  );
}
