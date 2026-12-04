"use client";

import getUsers, { deleteUser } from "../../../../../app/actions/user-actions";
import { DataTable } from "../../../../../components/data-table/data-table";
import React, { useEffect } from "react";
import { User } from "../../../../../app/models/user";
import UserFormDialog from "../../../../../components/forms/user-form-dialog";
import { DataTableRowActions } from "../../../../../components/data-table/data-table-row-actions";
import { Avatar, AvatarFallback, AvatarImage } from "../../../../../components/ui/avatar";
import { DataTableColumnHeader } from "../../../../../components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "../../../../../components/ui/checkbox";
import { useToast } from "../../../../../hooks/use-toast";

export default function UsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = React.useState<User[]>([]);
  const [open, setOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    getUsers().then((data) => setUsers(data));
  };

  const columns: ColumnDef<User>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => <div className="font-medium text-[#141413] min-w-[120px]">{row.getValue("name") || "—"}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "email",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      cell: ({ row }) => (
        <span className="max-w-[400px] truncate text-xs sm:text-sm text-[#3D3730]">
          {row.getValue("email")}
        </span>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "isAdmin",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const isAdmin = Boolean(row.getValue("isAdmin"));
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
              isAdmin
                ? "bg-[#EFE5DC] text-[#7E4D32] border-[#DEC9B8]"
                : "bg-[#FAF8F5] text-[#5A5248] border-[#DDD5C7]"
            }`}
          >
            {isAdmin ? "Studio Admin" : "Collector"}
          </span>
        );
      },
    },
    {
      accessorKey: "image",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Profile" />,
      cell: ({ row }) => {
        const label = ((row.getValue("name") as string) || (row.getValue("email") as string) || "U")
          .charAt(0)
          .toUpperCase();
        return (
          <Avatar className="h-8 w-8 border border-[#E6E0D6]">
            <AvatarImage src={row.getValue("image")} />
            <AvatarFallback className="bg-[#EFE9DF] text-[#7E4D32] text-xs font-semibold">
              {label}
            </AvatarFallback>
          </Avatar>
        );
      },
      enableSorting: false,
      enableHiding: true,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions
          row={row}
          menuItems={[
            {
              value: "Edit",
              onClick: () => {
                setSelectedUser(row.original);
                setOpen(true);
              },
            },
            {
              value: "Make a Copy",
              onClick: () => {
                setSelectedUser({ ...row.original, id: "" });
                setOpen(true);
              },
            },
            { value: "Separator" },
            {
              value: "Delete",
              className: "text-destructive",
              onClick: async () => {
                const ret = await deleteUser(row.original.id);
                if (ret.status != 200) {
                  toast({
                    variant: "destructive",
                    title: "Error!",
                    description: ret.message,
                  });
                } else {
                  toast({
                    variant: "default",
                    title: "Success!",
                    description: ret.message,
                  });
                  refreshData();
                }
              },
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="pb-6 border-b border-[#E6E0D6]">
        <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1">
          Registered Members
        </span>
        <h1 className="font-cormorant font-normal text-4xl text-[#141413]">Collectors &amp; Team</h1>
        <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
          View registered collectors and manage Studio Admin permissions.
        </p>
      </div>

      <div className="bg-white border border-[#E6E0D6] rounded-xl p-4 sm:p-6">
        <DataTable
          data={users}
          columns={columns}
          filterOn="name"
          additionalActions={
            <UserFormDialog
              open={open}
              setOpen={(value) => {
                setOpen(value);
                if (value === false) {
                  setSelectedUser(null);
                }
              }}
              refreshFn={refreshData}
              selectedUser={selectedUser}
            />
          }
        />
      </div>
    </div>
  );
}
