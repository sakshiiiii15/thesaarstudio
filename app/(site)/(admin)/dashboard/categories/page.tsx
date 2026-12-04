"use client";

import { DataTable } from "../../../../../components/data-table/data-table";
import React, { useEffect, useState } from "react";
import { DataTableRowActions } from "../../../../../components/data-table/data-table-row-actions";
import { DataTableColumnHeader } from "../../../../../components/data-table/data-table-column-header";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "../../../../../components/ui/checkbox";
import { useToast } from "../../../../../hooks/use-toast";
import { Category } from "../../../../../app/models/category";
import CategoryFormDialog from "../../../../../components/forms/category-form-dialog";
import getCategories, { deleteCategory } from "../../../../../app/actions/category-actions";

export default function CategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [fromType, setFromType] = useState<"category" | "image" | "parent">("category");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    getCategories().then((data) => {
      setCategories(data);
    });
  };

  const columns: ColumnDef<Category>[] = [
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
      header: ({ column }) => <DataTableColumnHeader column={column} title="Collection Name" />,
      cell: ({ row }) => <div className="font-medium text-[#141413] min-w-[160px]">{row.getValue("name")}</div>,
      enableHiding: false,
    },
    {
      accessorKey: "description",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Curatorial Note" />,
      cell: ({ row }) => <div className="max-w-md truncate text-xs text-[#5A5248]">{row.getValue("description")}</div>,
      enableHiding: false,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions
          row={row}
          menuItems={[
            {
              value: "Edit Collection",
              onClick: () => {
                setSelectedCategory(row.original);
                setFromType("category");
                setOpen(true);
              },
            },
            {
              value: "Duplicate",
              onClick: () => {
                setSelectedCategory({ ...row.original, id: "" });
                setFromType("category");
                setOpen(true);
              },
            },
            { value: "Separator" },
            {
              value: "Upload Cover Photo",
              onClick: () => {
                setSelectedCategory(row.original);
                setFromType("image");
                setOpen(true);
              },
            },
            {
              value: "Set Parent Collection",
              onClick: () => {
                setSelectedCategory(row.original);
                setFromType("parent");
                setOpen(true);
              },
            },
            { value: "Separator" },
            {
              value: "Delete",
              className: "text-destructive",
              onClick: async () => {
                const ret = await deleteCategory(row.original.id);
                if (ret.status != 200) {
                  toast({
                    variant: "destructive",
                    title: "Error!",
                    description: ret.message,
                  });
                } else {
                  toast({
                    variant: "default",
                    title: "Collection Removed",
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
          Gallery Structure
        </span>
        <h1 className="font-cormorant font-normal text-4xl text-[#141413]">Curated Collections</h1>
        <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
          Organize Original Paintings, Fine Art Prints, Textured Studies, and upcoming series.
        </p>
      </div>

      <div className="bg-white border border-[#E6E0D6] rounded-xl p-4 sm:p-6">
        <DataTable
          data={categories}
          columns={columns}
          filterOn="name"
          additionalActions={
            <CategoryFormDialog
              open={open}
              setOpen={(value) => {
                setOpen(value);
                if (value === false) {
                  setSelectedCategory(null);
                  setFromType("category");
                }
              }}
              refreshFn={refreshData}
              selectedCategory={selectedCategory}
              fromType={fromType}
            />
          }
        />
      </div>
    </div>
  );
}
