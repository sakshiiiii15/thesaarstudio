import {
  LayoutDashboard,
  ShoppingBag,
  Image as ImageIcon,
  FolderKanban,
  Sparkles,
  Users,
  BellRing,
} from "lucide-react";

export const AdminSidebarNavData = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: LayoutDashboard,
    isActive: true,
    items: [],
  },
  {
    title: "Orders",
    url: "/dashboard/orders",
    icon: ShoppingBag,
    isActive: true,
    items: [],
  },
  {
    title: "Artworks",
    url: "/dashboard/products",
    icon: ImageIcon,
    isActive: true,
    items: [],
  },
  {
    title: "Collections",
    url: "/dashboard/categories",
    icon: FolderKanban,
    isActive: true,
    items: [],
  },
  {
    title: "Featured Pieces",
    url: "/dashboard/most-popular",
    icon: Sparkles,
    isActive: true,
    items: [],
  },
  {
    title: "VIP Waitlist",
    url: "/dashboard/vip",
    icon: BellRing,
    isActive: true,
    items: [],
  },
  {
    title: "Collectors",
    url: "/dashboard/users",
    icon: Users,
    isActive: true,
    items: [],
  },
];
