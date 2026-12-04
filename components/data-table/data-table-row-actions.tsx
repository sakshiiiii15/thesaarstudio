/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Row } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { MouseEventHandler } from "react";
import { useRouter } from "next/navigation";

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
  menuItems: {
    value: string;
    onClick?: MouseEventHandler<HTMLDivElement>;
    disabled?: boolean;
    link?: string;
    className?: string;
  }[];
}

export function DataTableRowActions<TData>({
  row,
  menuItems,
}: DataTableRowActionsProps<TData>) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
        >
          <MoreHorizontal />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[160px]">
        {menuItems.map((menuItem, index) => {
          if (menuItem.disabled == undefined) {
            menuItem.disabled = false;
          }
          if (menuItem.value == "Separator") {
            return <DropdownMenuSeparator key={index} />;
          }
          return (
            <DropdownMenuItem
              disabled={menuItem.disabled}
              key={index}
              onClick={(e) => {
                if (menuItem.onClick) {
                  menuItem.onClick(e);
                }
                if (menuItem.link) {
                  router.push(menuItem.link);
                }
              }}
              className={menuItem.className}
            >
              {menuItem.value}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
