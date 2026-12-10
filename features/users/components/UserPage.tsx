"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/table/DataTable";

import useUser from "../hooks/use-user";
import type { UserItem, UserQuery } from "../types/user.type";
import { getUserColumns } from "./columns";
import DeleteConfirmAlert from "@/components/alerts/DeleteConfirmAlert";

const USERS_URI = "/admin/users";

const SORT_BY_OPTIONS = [
  { value: "full_name", label: "Full name" },
  { value: "email", label: "Email" },
  { value: "created_at", label: "Created at" },
];

const SORT_ORDER_OPTIONS = [
  { value: "ASC", label: "Ascending" },
  { value: "DESC", label: "Descending" },
];

const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Admin" },
  { value: "PARTNER", label: "Partner" },
  { value: "CUSTOMER", label: "Customer" },
];

export default function UserPage() {
  const t = useTranslations("common");
  const tList = useTranslations("user_list");
  const router = useRouter();

  const { useUserList, useUserDelete } = useUser();

  // UI state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Sort state
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");

  // Filter state
  const [filter, setFilter] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "",
  });

  // Query state
  const [query, setQuery] = useState<UserQuery>({
    page: 1,
    limit: 10,
    sort_by: "created_at",
    sort_order: "DESC",
  });

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null);

  // API
  const { data, isLoading, isFetching } = useUserList(query);

  const { mutateAsync: deleteUser, isPending: isDeleting } = useUserDelete();

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  // Table columns
  const columns = useMemo(
    () =>
      getUserColumns({
        t,
        onEdit: (user) => router.push(`${USERS_URI}/${user.id}`),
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
      sort_by: sortBy,
      sort_order: sortOrder,
      full_name: filter.full_name.trim() || undefined,
      email: filter.email.trim() || undefined,
      phone: filter.phone.trim() || undefined,
      role: filter.role || undefined,
    });
  };

  // Clear filters
  const handleClearFilters = () => {
    const defaultSortBy = "created_at";
    const defaultSortOrder = "DESC";

    setFilter({
      full_name: "",
      email: "",
      phone: "",
      role: "",
    });

    setSortBy(defaultSortBy);
    setSortOrder(defaultSortOrder);
    setPage(1);

    setQuery({
      page: 1,
      limit,
      sort_by: defaultSortBy,
      sort_order: defaultSortOrder,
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

  // Delete multiple users
  const handleDeleteMany = async (ids: (string | number)[]) => {
    await Promise.all(ids.map((id) => deleteUser(String(id))));
  };

  // Delete one user
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    await deleteUser(deleteTarget.id);
    setDeleteTarget(null);
  };

  const hasFilter =
    filter.full_name.trim() !== "" ||
    filter.email.trim() !== "" ||
    filter.phone.trim() !== "" ||
    filter.role !== "";

  const hasActiveSearch =
    hasFilter || sortBy !== "created_at" || sortOrder !== "DESC";

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
          {tList("title")}
        </h1>
      </div>

      {/* Filter section */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Sort by */}
          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value || "id")}
          >
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Sort by">
                {
                  SORT_BY_OPTIONS.find((option) => option.value === sortBy)
                    ?.label
                }
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {SORT_BY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort order */}
          <Select
            value={sortOrder}
            onValueChange={(value) => setSortOrder(value || "ASC")}
          >
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Sort order">
                {
                  SORT_ORDER_OPTIONS.find(
                    (option) => option.value === sortOrder
                  )?.label
                }
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {SORT_ORDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Role */}
          <Select
            value={filter.role || "all"}
            onValueChange={(value) =>
              setFilter((prev) => ({
                ...prev,
                role: value === "all" ? "" : value ?? "",
              }))
            }
          >
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="Filter by role">
                {filter.role
                  ? ROLE_OPTIONS.find((option) => option.value === filter.role)
                      ?.label
                  : "All roles"}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>

              {ROLE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Full name */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.full_name}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  full_name: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("fields.full_name")}
              className="pl-9"
            />
          </div>

          {/* Email */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.email}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("fields.email")}
              className="pl-9"
            />
          </div>

          {/* Phone */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.phone}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  phone: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("fields.phone")}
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
            disabled={!hasActiveSearch}
            className="h-11 rounded-[3px] border-[#0071c2] px-4 text-[#0071c2] hover:bg-[#ebf3ff] disabled:opacity-40"
          >
            <X className="mr-2 h-4 w-4" />
            {t("filters.clear")}
          </Button>
        </div>
      </div>

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<UserItem>
          columns={columns}
          data={rows}
          uri={USERS_URI}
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
      />
    </div>
  );
}
