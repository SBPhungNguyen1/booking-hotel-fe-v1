// "use client";

// import { useState } from "react";
// import { useTranslations } from "next-intl";
// import { useTable, type ColumnDef } from "@tanstack/react-table";

// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";

// import { TableToolbar } from "@/components/table/TableToolbar";
// import { tableFeaturesConfig } from "./config/table-features";
// import { DataTablePagination } from "./DataTablePagination";
// import LoadingSpinner from "../ui/loading-spinner";

// interface DataTableProps<TData extends { id: string | number }> {
//   columns: ColumnDef<typeof tableFeaturesConfig, TData>[];
//   data: TData[];

//   uri?: string;
//   handleDeleteMany?: (selectedIds: (string | number)[]) => void;

//   page: number;
//   limit: number;
//   total: number;

//   onPageChange: (page: number) => void;
//   onLimitChange: (limit: number) => void;

//   loading?: boolean;

//   allowAdd: boolean;
//   allowDelete: boolean;
// }

// export function DataTable<TData extends { id: string | number }>({
//   columns,
//   data,
//   uri,
//   handleDeleteMany,
//   page,
//   limit,
//   total,
//   onPageChange,
//   onLimitChange,
//   loading,
//   allowAdd,
//   allowDelete,
// }: DataTableProps<TData>) {
//   const [rowSelection, setRowSelection] = useState({});

//   const table = useTable({
//     features: tableFeaturesConfig,

//     data,
//     columns,

//     state: {
//       rowSelection,
//       pagination: {
//         pageIndex: page - 1,
//         pageSize: limit,
//       },
//     },

//     enableRowSelection: true,

//     onRowSelectionChange: setRowSelection,

//     onPaginationChange: (updater) => {
//       const currentPagination = {
//         pageIndex: page - 1,
//         pageSize: limit,
//       };

//       const newState =
//         typeof updater === "function" ? updater(currentPagination) : updater;

//       if (newState.pageIndex !== page - 1) {
//         onPageChange(newState.pageIndex + 1);
//       }

//       if (newState.pageSize !== limit) {
//         onLimitChange(newState.pageSize);
//       }
//     },

//     // Server-side pagination
//     rowCount: total,
//     manualPagination: true,
//   });

//   const selectedIds = table
//     .getSelectedRowModel()
//     .rows.map((row) => row.original.id);

//   const t = useTranslations("common.table");

//   return (
//     <div className="relative mx-4 w-full pr-8">
//       {uri && (allowAdd || (allowDelete && handleDeleteMany)) && (
//         <TableToolbar
//           selectedCount={selectedIds.length}
//           uri={uri}
//           onDelete={() => {
//             if (handleDeleteMany) {
//               handleDeleteMany(selectedIds);
//             }
//           }}
//           allowAdd={allowAdd}
//           allowDelete={allowDelete}
//         />
//       )}

//       <div className="relative w-full overflow-x-auto rounded-md border">
//         <Table className="min-w-full w-max">
//           <TableHeader className="bg-[#e4fff5] dark:bg-[#354f49]">
//             {table.getHeaderGroups().map((headerGroup) => (
//               <TableRow key={headerGroup.id}>
//                 {headerGroup.headers.map((header) => (
//                   <TableHead
//                     key={header.id}
//                     className="font-bold dark:text-gray-50"
//                   >
//                     {header.isPlaceholder ? null : (
//                       <table.FlexRender header={header} />
//                     )}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>

//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-24 text-center"
//                 >
//                   <LoadingSpinner />
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   data-state={row.getIsSelected() && "selected"}
//                   className="hover:bg-amber-50/20"
//                 >
//                   {row.getAllCells().map((cell) => (
//                     <TableCell key={cell.id} className="whitespace-nowrap">
//                       <table.FlexRender cell={cell} />
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-24 text-center"
//                 >
//                   {t("no_results")}
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       <DataTablePagination table={table} totalRows={total} />
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useTable, type ColumnDef } from "@tanstack/react-table";
import { Inbox } from "lucide-react";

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

  const t = useTranslations("common.table");

  return (
    <div className="w-full min-w-0 space-y-3">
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

      <div className="overflow-hidden rounded-[4px] border border-[#e7e7e7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-[#1c1f26]">
        <div className="w-full overflow-x-auto">
          <Table className="w-max min-w-full text-sm">
            <TableHeader className="border-b-2 border-[#003580] bg-[#f2f8fd] dark:border-[#4a90e2] dark:bg-[#242a36]">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-0 hover:bg-transparent"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="h-12 whitespace-nowrap px-4 text-xs font-bold uppercase tracking-wide text-[#003580] dark:text-gray-100"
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
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={columns.length}
                    className="h-40 text-center"
                  >
                    <LoadingSpinner />
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="border-b border-[#e7e7e7] transition-colors hover:bg-[#f2f8fd] data-[state=selected]:bg-[#e6f0fb] dark:border-white/10 dark:hover:bg-white/5 dark:data-[state=selected]:bg-[#0071c2]/20"
                  >
                    {row.getAllCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className="whitespace-nowrap px-4 py-3 text-[#1a1a1a] dark:text-gray-100"
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columns.length} className="h-40">
                    <div className="flex flex-col items-center justify-center gap-2 text-[#595959] dark:text-gray-400">
                      <Inbox className="h-8 w-8" />
                      <span className="text-sm">{t("no_results")}</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="border-t border-[#e7e7e7] bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1c1f26]">
          <DataTablePagination table={table} totalRows={total} />
        </div>
      </div>
    </div>
  );
}
