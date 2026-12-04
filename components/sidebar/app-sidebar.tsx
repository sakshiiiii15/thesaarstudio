"use client";

import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "../../components/ui/sidebar";
import { SidebarLogo } from "./sidebar-logo";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { useSession } from "next-auth/react";
import { AdminSidebarNavData } from "../../data/admin-sidebar-nav-data";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();

  return (
    <Sidebar
      collapsible="icon"
      className="bg-[#F5F1EA] border-r border-[#E6E0D6] text-[#141413]"
      {...props}
    >
      <SidebarHeader className="bg-[#F5F1EA] border-b border-[#EAE3D8] py-3">
        <SidebarLogo />
      </SidebarHeader>
      <SidebarContent className="bg-[#F5F1EA] py-3">
        <NavMain items={AdminSidebarNavData} />
      </SidebarContent>
      <SidebarFooter className="bg-[#F5F1EA] border-t border-[#EAE3D8] py-2">
        <NavUser
          user={{
            name: session?.user?.name ?? "Sakshi Tiwari",
            email: session?.user?.email ?? "",
            avatar: session?.user?.image ?? "",
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
