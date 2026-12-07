"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useTable, type ColumnDef } from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { TableToolbar } from "@/components/table/TableToolbar";
import { tableFeaturesConfig } from "./config/table-features";
import { DataTablePagination } from "./DataTablePagination";
import LoadingSpinner from "../ui/loading-spinner";

interface DataTableProps<TData extends { id: string | number }> {
  columns: ColumnDef<typeof tableFeaturesConfig, TData>[];
  data: TData[];

  uri?: string;
  handleDeleteMany?: (selectedIds: (string | number)[]) => void;

  page: number;
  limit: number;
  total: number;

  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;

  loading?: boolean;

  allowAdd: boolean;
  allowDelete: boolean;
}

export function DataTable<TData extends { id: string | number }>({
  columns,
  data,
  uri,
  handleDeleteMany,
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
  loading,
  allowAdd,
  allowDelete,
}: DataTableProps<TData>) {
  const [rowSelection, setRowSelection] = useState({});

  const table = useTable({
    features: tableFeaturesConfig,

    data,
    columns,

    state: {
      rowSelection,
      pagination: {
        pageIndex: page - 1,
        pageSize: limit,
      },
    },

    enableRowSelection: true,

    onRowSelectionChange: setRowSelection,

    onPaginationChange: (updater) => {
      const currentPagination = {
        pageIndex: page - 1,
        pageSize: limit,
      };

      const newState =
        typeof updater === "function" ? updater(currentPagination) : updater;

      if (newState.pageIndex !== page - 1) {
        onPageChange(newState.pageIndex + 1);
      }

      if (newState.pageSize !== limit) {
        onLimitChange(newState.pageSize);
      }
    },

    // Server-side pagination
    rowCount: total,
    manualPagination: true,
  });

  const selectedIds = table
    .getSelectedRowModel()
    .rows.map((row) => row.original.id);

  const t = useTranslations("index");

  return (
    <div className="relative mx-4 w-full pr-8">
      {uri && (allowAdd || (allowDelete && handleDeleteMany)) && (
        <TableToolbar
          selectedCount={selectedIds.length}
          uri={uri}
          onDelete={() => {
            if (handleDeleteMany) {
              handleDeleteMany(selectedIds);
            }
          }}
          allowAdd={allowAdd}
          allowDelete={allowDelete}
        />
      )}

      <div className="relative w-full overflow-x-auto rounded-md border">
        <Table className="min-w-full w-max">
          <TableHeader className="bg-[#e4fff5] dark:bg-[#354f49]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="font-bold dark:text-gray-50"
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <LoadingSpinner />
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="hover:bg-amber-50/20"
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className="whitespace-nowrap">
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {t("no_results")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination table={table} totalRows={total} />
    </div>
  );
}
