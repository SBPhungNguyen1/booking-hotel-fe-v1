"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table/DataTable";

import RoleUpdateDialog from "./RoleUpdateDialog";
import useRole from "../hooks/use-role";
import type { RoleItem, RoleQuery } from "../types/role.type";
import { getRoleColumns } from "./columns";

const ROLES_URI = "/admin/roles";

export default function RolePage() {
  const t = useTranslations("common");
  const tList = useTranslations("role_list");

  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);

  const handleEdit = (role: RoleItem) => {
    setSelectedRole(role);
    setIsUpdateOpen(true);
  };

  const { useRoleList } = useRole();

  // Filter state
  const [filter, setFilter] = useState({
    name: "",
    description: "",
  });

  // Query state

  const [query, setQuery] = useState<RoleQuery>({
    page: 1,
    limit: 10,
    sort_by: "created_at",
    sort_order: "DESC",
  });

  // API
  const { data, isLoading, isFetching } = useRoleList(query);

  // Response mapping
  const rows = data?.data?.items ?? [];
  const total = data?.data?.meta?.total ?? 0;

  // Table columns

  const columns = useMemo(
    () =>
      getRoleColumns({
        t,
        onEdit: handleEdit,
      }),
    [t]
  );

  // Search
  const handleSearch = () => {
    setQuery((prev) => ({
      ...prev,
      page: 1,
      name: filter.name.trim() || undefined,
      description: filter.description.trim() || undefined,
    }));
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilter({
      name: "",
      description: "",
    });

    setQuery((prev) => ({
      ...prev,
      page: 1,
      name: undefined,
      description: undefined,
    }));
  };

  const hasFilter =
    filter.name.trim() !== "" || filter.description.trim() !== "";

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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Role name */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.name}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("fields.role")}
              className="h-11 pl-9"
            />
          </div>

          {/* Description */}
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#595959]" />

            <Input
              value={filter.description}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("fields.description")}
              className="h-11 pl-9"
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

      {/* Data table */}
      <div className="w-full min-w-0 overflow-hidden">
        <DataTable<RoleItem>
          columns={columns}
          data={rows}
          uri={ROLES_URI}
          page={query.page}
          limit={query.limit}
          total={total}
          onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))}
          onLimitChange={(limit) =>
            setQuery((prev) => ({ ...prev, page: 1, limit }))
          }
          loading={isLoading || isFetching}
          allowAdd={false}
          allowDelete={false}
        />
      </div>

      {selectedRole && (
        <RoleUpdateDialog
          open={isUpdateOpen}
          onOpenChange={(open) => {
            setIsUpdateOpen(open);

            if (!open) {
              setSelectedRole(null);
            }
          }}
          role={selectedRole}
        />
      )}
    </div>
  );
}
