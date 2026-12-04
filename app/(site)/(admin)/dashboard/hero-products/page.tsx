"use client";

import { DataTable } from "../../../../../components/data-table/data-table";
import React, { useEffect, useState } from "react";
import { DataTableColumnHeader } from "../../../../../components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "../../../../../components/ui/checkbox";
import { useToast } from "../../../../../hooks/use-toast";
import { Product } from "../../../../../app/models/product";
import { changeHeroProductStatus, getProducts } from "../../../../../app/actions/product-actions";
import { Switch } from "../../../../../components/ui/switch";

export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    getProducts().then((data) => {
      setProducts(data);
    });
  };

  const columns: ColumnDef<Product>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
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
      cell: ({ row }) => <div className="w-[80px]">{row.getValue("name")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "description",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Description" />,
      cell: ({ row }) => <div className="max-w-96 truncate">{row.getValue("description")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "heroProduct",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Active Status" />,
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <span className="max-w-[500px] font-medium">
              {
                <div className="flex items-center space-x-2">
                  <Switch
                    id={"heroProduct" + row.original.id.toString()}
                    checked={row.original.heroProduct}
                    onClick={async () => {
                      const ret = await changeHeroProductStatus(row.original.id, !row.original.heroProduct);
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
                    }}
                  />
                </div>
              }
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="h-full flex-1 flex-col space-y-8 p-8">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome back!</h2>
            <p className="text-muted-foreground">Here&apos;s a list of your products!</p>
          </div>
        </div>
        <DataTable data={products} columns={columns} filterOn="name" />
      </div>
    </>
  );
}
