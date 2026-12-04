"use client";

import { DataTable } from "../../../../../components/data-table/data-table";
import React, { useEffect, useState } from "react";
import { DataTableRowActions } from "../../../../../components/data-table/data-table-row-actions";
import { DataTableColumnHeader } from "../../../../../components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "../../../../../components/ui/checkbox";
import { useToast } from "../../../../../hooks/use-toast";
import { Product } from "../../../../../app/models/product";
import ProductFormDialog from "../../../../../components/forms/product-form-dialog";
import { deleteProduct, getProducts } from "../../../../../app/actions/product-actions";
import { formatINR } from "../../../../../lib/artwork-utils";

export default function ProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [fromType, setFromType] = useState<"product" | "image" | "parent">("product");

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
      accessorKey: "description",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Description & Specs" />,
      cell: ({ row }) => <div className="max-w-sm truncate text-xs text-[#5A5248]">{row.getValue("description")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "price",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Price (INR)" />,
      cell: ({ row }) => <div className="font-semibold text-[#141413]">{formatINR(row.getValue("price"))}</div>,
    },
    {
      accessorKey: "inStock",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Availability" />,
      cell: ({ row }) => {
        const available = Boolean(row.getValue("inStock"));
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
              available
                ? "bg-[#E7EFE8] text-[#285E34] border-[#C5DEC8]"
                : "bg-[#EFE9DF] text-[#5A5248] border-[#DDD5C7]"
            }`}
          >
            {available ? "Available" : "Sold / Archive"}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions
          row={row}
          menuItems={[
            {
              value: "Edit Artwork",
              onClick: () => {
                setSelectedProduct(row.original);
                setFromType("product");
                setOpen(true);
              },
            },
            {
              value: "Duplicate",
              onClick: () => {
                setSelectedProduct({ ...row.original, id: "" });
                setFromType("product");
                setOpen(true);
              },
            },
            { value: "Separator" },
            {
              value: "Upload Photos",
              onClick: () => {
                setSelectedProduct(row.original);
                setFromType("image");
                setOpen(true);
              },
            },
            {
              value: "Assign Collections",
              onClick: () => {
                setSelectedProduct(row.original);
                setFromType("parent");
                setOpen(true);
              },
            },
            { value: "Separator" },
            {
              value: "Delete",
              className: "text-destructive",
              onClick: async () => {
                const ret = await deleteProduct(row.original.id);
                if (ret.status != 200) {
                  toast({
                    variant: "destructive",
                    title: "Error!",
                    description: ret.message,
                  });
                } else {
                  toast({
                    variant: "default",
                    title: "Artwork Removed",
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
          Atelier Catalog
        </span>
        <h1 className="font-cormorant font-normal text-4xl text-[#141413]">Studio Artworks</h1>
        <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
          Add paintings and archival prints, update INR pricing, assign collections, and upload photos.
        </p>
      </div>

      <div className="bg-white border border-[#E6E0D6] rounded-xl p-4 sm:p-6">
        <DataTable
          data={products}
          columns={columns}
          filterOn="name"
          additionalActions={
            <ProductFormDialog
              open={open}
              setOpen={(value) => {
                setOpen(value);
                if (value === false) {
                  setSelectedProduct(null);
                  setFromType("product");
                }
              }}
              refreshFn={refreshData}
              selectedProduct={selectedProduct}
              fromType={fromType}
            />
          }
        />
      </div>
    </div>
  );
}
