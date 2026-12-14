"use client";

import { useTranslations } from "next-intl";

import { PortalHeader } from "./PortalHeader";

export function AdminHeader() {
  const t = useTranslations("admin_header");

  return <PortalHeader portal="admin" title={t("title")} />;
}
