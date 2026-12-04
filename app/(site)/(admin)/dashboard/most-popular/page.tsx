"use client";

import { DataTable } from "../../../../../components/data-table/data-table";
import React, { useEffect, useState } from "react";
import { DataTableColumnHeader } from "../../../../../components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "../../../../../components/ui/checkbox";
import { useToast } from "../../../../../hooks/use-toast";
import { Product } from "../../../../../app/models/product";
import { changeMostPopularStatus, getProducts } from "../../../../../app/actions/product-actions";
import { Switch } from "../../../../../components/ui/switch";
import { formatINR } from "../../../../../lib/artwork-utils";

export default function FeaturedPiecesPage() {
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
      header: ({ column }) => <DataTableColumnHeader column={column} title="Artwork" />,
      cell: ({ row }) => <div className="font-medium text-[#141413] min-w-[140px]">{row.getValue("name")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "price",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Price (INR)" />,
      cell: ({ row }) => <div className="font-semibold text-[#141413]">{formatINR(row.getValue("price"))}</div>,
    },
    {
      accessorKey: "description",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Description" />,
      cell: ({ row }) => <div className="max-w-sm truncate text-xs text-[#5A5248]">{row.getValue("description")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "mostPopular",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Hero Featured Strip" />,
      cell: ({ row }) => {
        return (
          <div className="flex items-center space-x-2">
            <Switch
              id={"mostPopular" + row.original.id.toString()}
              checked={row.original.mostPopular}
              onClick={async () => {
                const ret = await changeMostPopularStatus(row.original.id, !row.original.mostPopular);
                if (ret.status != 200) {
                  toast({
                    variant: "destructive",
                    title: "Error!",
                    description: ret.message,
                  });
                } else {
                  toast({
                    variant: "default",
                    title: "Updated Featured Pieces",
                    description: ret.message,
                  });
                  refreshData();
                }
              }}
            />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 text-left">
      <div className="pb-6 border-b border-[#E6E0D6]">
        <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1">
          Homepage Spotlight
        </span>
        <h1 className="font-cormorant font-normal text-4xl text-[#141413]">Featured Pieces</h1>
        <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
          Toggle which artworks appear in the 4-artwork featured strip beneath your studio introduction.
        </p>
      </div>

      <div className="bg-white border border-[#E6E0D6] rounded-xl p-4 sm:p-6">
        <DataTable data={products} columns={columns} filterOn="name" />
      </div>
    </div>
  );
}
