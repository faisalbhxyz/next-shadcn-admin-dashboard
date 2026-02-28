import { getSidebarIcons, type SidebarIconComponent } from "@/components/icons";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: SidebarIconComponent;
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
  icon?: SidebarIconComponent;
  subItems?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

/** Base path for sidebar links. Use "" for (dashboard) layout (routes at /, /orders). Use "/dashboard/ecommerce" for dashboard layout. */
export function getSidebarItems(basePath: string): NavGroup[] {
  const icons = getSidebarIcons();
  const base = basePath === "" ? "" : basePath.replace(/\/$/, "");
  const url = (segment: string) => (base ? `${base}${segment}` : segment || "/");
  return [
    {
      id: 1,
      label: "Admin Dashboard",
      items: [
        { title: "Overview", url: base || "/", icon: icons.LayoutDashboard },
        { title: "Homepage Sections", url: url("/homepage/sections"), icon: icons.PanelLeft },
        { title: "Orders", url: url("/orders"), icon: icons.ShoppingCart },
        { title: "Products", url: url("/products"), icon: icons.Package },
        { title: "Categories", url: url("/categories"), icon: icons.FolderTree },
        { title: "Banners", url: url("/banners"), icon: icons.PanelLeft },
        { title: "Customers", url: url("/customers"), icon: icons.Users },
        { title: "Coupons", url: url("/coupons"), icon: icons.Gift },
        { title: "Inventory", url: url("/inventory"), icon: icons.Package },
        { title: "Shipping", url: url("/shipping"), icon: icons.Truck },
        { title: "Reports", url: url("/reports"), icon: icons.ChartBar },
        { title: "Settings", url: url("/settings"), icon: icons.Settings },
      ],
    },
  ];
}

/** Sidebar items for (dashboard) layout — routes at /, /orders, /products, etc. */
export const sidebarItems = getSidebarItems("");
