"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertTriangle, FileText, Mail, Phone, RefreshCw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/table/DataTable";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";

import usePartner from "../hooks/use-partner";
import type { PartnerItem, PartnerQuery } from "../types/partner.type";
import { getPartnerColumns } from "./columns";

const PARTNERS_URI = "/admin/partners";

export default function PartnerPage() {
  const t = useTranslations("index");
  const router = useRouter();

  const { usePartnerList, usePartnerDelete } = usePartner();

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Filter state
  const [filter, setFilter] = useState({
    business_name: "",
    business_email: "",
    business_phone: "",
    tax_code: "",
  });

  // Query state
  const [query, setQuery] = useState<PartnerQuery>({
    page: 1,
    limit: 10,
    sort_by: "created_at",
    sort_order: "DESC",
  });

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<PartnerItem | null>(null);

  // API
  const { data, isLoading, isFetching, isError, refetch } =
    usePartnerList(query);

  const { mutateAsync: deletePartner, isPending: isDeleting } =
    usePartnerDelete();

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  // Table columns
  const columns = useMemo(
    () =>
      getPartnerColumns({
        t,
        onView: (partner) => router.push(`${PARTNERS_URI}/${partner.id}`),
        onEdit: (partner) =>
          router.push(`${PARTNERS_URI}/${partner.id}/edit`),
        onDelete: setDeleteTarget,
      }),
    [t, router]
  );

  // Search
  const handleSearch = () => {
    setPage(1);

    setQuery({
      page: 1,
      limit,
      sort_by: "created_at",
      sort_order: "DESC",
      business_name: filter.business_name.trim() || undefined,
      business_email: filter.business_email.trim() || undefined,
      business_phone: filter.business_phone.trim() || undefined,
      tax_code: filter.tax_code.trim() || undefined,
    });
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilter({
      business_name: "",
      business_email: "",
      business_phone: "",
      tax_code: "",
    });

    setPage(1);

    setQuery({
      page: 1,
      limit,
      sort_by: "created_at",
      sort_order: "DESC",
    });
  };

  // Pagination
  const handlePageChange = (newPage: number) => {
    setPage(newPage);

    setQuery((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);

    setQuery((prev) => ({
      ...prev,
      page: 1,
      limit: newLimit,
    }));
  };

  // Delete multiple partners
  const handleDeleteMany = async (ids: (string | number)[]) => {
    await Promise.all(ids.map((id) => deletePartner(String(id))));
  };

  // Delete one partner
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    await deletePartner(deleteTarget.id);
    setDeleteTarget(null);
  };

  const hasFilter =
    filter.business_name.trim() !== "" ||
    filter.business_email.trim() !== "" ||
    filter.business_phone.trim() !== "" ||
    filter.tax_code.trim() !== "";

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {t("partner_list.title")}
        </h1>

        <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
          {t("partner_list.description")}
        </p>
      </div>

      {/* Filter section */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Business name */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.business_name}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  business_name: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("partner_list.business_name")}
              className="pl-9"
            />
          </div>

          {/* Business email */}
          <div className="relative min-w-0">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.business_email}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  business_email: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("partner_list.business_email")}
              className="pl-9"
            />
          </div>

          {/* Business phone */}
          <div className="relative min-w-0">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.business_phone}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  business_phone: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("partner_list.business_phone")}
              className="pl-9"
            />
          </div>

          {/* Tax code */}
          <div className="relative min-w-0">
            <FileText className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.tax_code}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  tax_code: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("partner_list.tax_code")}
              className="pl-9"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            onClick={handleSearch}
            className="h-11 rounded-[3px] bg-[#0071c2] px-5 text-white hover:bg-[#005999]"
          >
            <Search className="mr-2 h-4 w-4" />
            {t("filters.search")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            disabled={!hasFilter}
            className="h-11 rounded-[3px] border-[#0071c2] px-4 text-[#0071c2] hover:bg-[#ebf3ff] disabled:opacity-40"
          >
            <X className="mr-2 h-4 w-4" />
            {t("filters.clear")}
          </Button>
        </div>
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex flex-col gap-3 rounded-md border border-[#f3c2c6] bg-[#fff5f6] p-4 text-sm text-[#a80d18] dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t("partner_list.load_error")}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="w-fit border-[#d4111e] text-[#d4111e] hover:bg-[#fde8ea] hover:text-[#d4111e]"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t("partner_list.retry")}
          </Button>
        </div>
      )}

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<PartnerItem>
          columns={columns}
          data={rows}
          uri={PARTNERS_URI}
          handleDeleteMany={handleDeleteMany}
          page={page}
          limit={limit}
          total={total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          loading={isLoading || isFetching}
          allowAdd
          allowDelete
        />
      </div>

      {/* Delete confirmation */}
      <DeleteConfirmAlert
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title={t("partner_list.delete_title")}
        description={t("partner_list.delete_description")}
      />
    </div>
  );
}
