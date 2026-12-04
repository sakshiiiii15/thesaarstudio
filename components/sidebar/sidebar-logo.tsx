"use client";

import * as React from "react";
import Link from "next/link";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../components/ui/sidebar";

export function SidebarLogo() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild className="hover:bg-[#EFE9DF]/70">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-[#9E6240]/15 border border-[#9E6240]/30 text-[#9E6240]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15.5 7.5C12.8 7.8 10.4 9.7 9.4 12.6C8.8 14.3 8.9 15.8 9.2 16.5C10.1 16.5 11.7 16.2 13.2 15.2C15.5 13.7 16.4 10.8 15.5 7.5Z"
                  fill="currentColor"
                  fillOpacity="0.85"
                />
                <path d="M8.5 16.8L14.2 10.2" stroke="#FAF8F5" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="grid flex-1 text-left leading-tight">
              <span className="truncate font-cormorant font-semibold text-lg text-[#141413]">
                The Saar Studio
              </span>
              <span className="truncate text-[10px] uppercase tracking-[0.18em] text-[#786F64]">
                Atelier Admin
              </span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
