"use client";

import { useTranslations } from "next-intl";

import { PortalHeader } from "./PortalHeader";

export function PartnerHeader() {
  const t = useTranslations("partner_header");

  return <PortalHeader portal="partner" title={t("title")} />;
}
