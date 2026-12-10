"use client";
import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useTranslations } from "next-intl";

export type BreadCrumbItem = {
  text: string;
  uri?: string;
};

export type BreadCrumbProps = {
  items?: BreadCrumbItem[];
};

export default function BreadCrumb(props?: BreadCrumbProps) {
  const t = useTranslations("common.nav");
  // neu rong --> mac dinh page dashboard
  if (props?.items?.length === 0)
    return (
      <Breadcrumb className="pb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>{t("dashboard")}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  return (
    <Breadcrumb className="pb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/dashboard">{t("dashboard")}</BreadcrumbLink>
        </BreadcrumbItem>
        {props?.items?.map((item, index) => (
          <React.Fragment key={index + 1}>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {index + 1 == props.items?.length || 0 ? (
                <BreadcrumbPage>{t(item.text)}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={item.uri}>{t(item.text)}</BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
