"use client";
import type { BreadCrumbItem } from "@/components/BreadCrumb";
import BreadCrumb from "@/components/BreadCrumb";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/table/DataTable";
import { columns } from "./columns";

export interface UserData {
  id: string | number;
  name: string;
  username: string;
  email: string;
  phone: string;
  created_at: string;
}

export default function UsersPage() {
  const data = [
    {
      id: "1",
      name: "Bon",
      username: "bon",
      email: "bon@example.com",
      phone: "0987654321",
      created_at: "11/11/2022",
    },
  ];

  const items: BreadCrumbItem[] = [];

  if (!data) return <div>Error loading users data</div>;

  return (
    <div className="md:w-full px-2">
      <BreadCrumb items={items} />

      <Card className="rounded-sm w-full overflow-x-hidden min-h-[75vh]">
        <DataTable
          columns={columns}
          data={data}
          uri="/users"
          page={1}
          limit={10}
          total={10}
          // loading={isLoading}
          onPageChange={() => {}}
          onLimitChange={() => {}}
          allowAdd={true}
          allowDelete={true}
          handleDeleteMany={() => {}}
        />
      </Card>
    </div>
  );
}
