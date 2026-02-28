"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import type { SVGProps } from "react";
import {
  Add01Icon,
  Alert01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  ArrowLeftDoubleIcon,
  ArrowRightDoubleIcon,
  Cancel01Icon,
  ChartColumnIcon,
  ChartIncreaseIcon,
  CheckmarkBadge01Icon,
  CheckmarkCircle01Icon,
  CircleIcon as CircleIconData,
  ClipboardIcon,
  DashboardSquare01Icon,
  DashboardSpeed01Icon,
  Database01Icon,
  Delete01Icon,
  DragDropVerticalIcon,
  GraduationScrollIcon,
  InformationCircleIcon,
  Edit01Icon,
  File01Icon,
  Folder01Icon,
  GiftIcon,
  GlobeIcon,
  HelpCircleIcon,
  Loading03Icon,
  LockIcon,
  Logout01Icon,
  MinusSignIcon,
  MoreHorizontalIcon as MoreHorizontalIconData,
  MoreVerticalIcon,
  Package01Icon,
  PanelLeftIcon as PanelLeftIconData,
  PencilEdit01Icon,
  Search01Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  ShoppingCart01Icon,
  TruckIcon,
  Upload01Icon,
  UserCircleIcon,
  UserGroupIcon,
  ViewIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";

type IconProps = {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
};

/** Icon type for Hugeicons (outline/fill same icon name in different packages). */
export type HugeiconsIconData = Parameters<typeof HugeiconsIcon>[0]["icon"];

function createIcon(icon: HugeiconsIconData) {
  return function Icon({ className, size = 24, style }: IconProps) {
    return (
      <HugeiconsIcon
        icon={icon}
        size={size}
        className={className}
        style={style}
      />
    );
  };
}

/** Sidebar icon: outline by default, fill when isActive. Pass same icon twice if you only have outline (free pack). */
export function createSidebarIcon(outline: HugeiconsIconData, fill?: HugeiconsIconData) {
  return function SidebarIcon({
    isActive = false,
    className,
    size = 24,
    style,
  }: IconProps & { isActive?: boolean }) {
    return (
      <HugeiconsIcon
        icon={outline}
        altIcon={fill ?? outline}
        showAlt={isActive}
        size={size}
        className={className}
        style={style}
      />
    );
  };
}

// Lucide-compatible names using Hugeicons free set
export const Pencil = createIcon(PencilEdit01Icon);
export const Edit01 = createIcon(Edit01Icon);
export const Globe = createIcon(GlobeIcon);
export const GripVertical = createIcon(DragDropVerticalIcon);
export const ChartBar = createIcon(ChartColumnIcon);
export const LayoutDashboard = createIcon(DashboardSquare01Icon);
export const Search = createIcon(Search01Icon);
export const ShoppingBag = createIcon(ShoppingBag01Icon);
export const Loader2Icon = createIcon(Loading03Icon);
export const ArrowLeft = createIcon(ArrowLeft01Icon);
export const ArrowRight = createIcon(ArrowRight01Icon);
export const Plus = createIcon(Add01Icon);
export const Trash2 = createIcon(Delete01Icon);
export const CircleUser = createIcon(UserCircleIcon);
export const EllipsisVertical = createIcon(MoreVerticalIcon);
export const LogOut = createIcon(Logout01Icon);
export const Ellipsis = createIcon(MoreHorizontalIconData);
export const Folder = createIcon(Folder01Icon);
export const Forward = createIcon(ArrowRight01Icon);
export const Eye = createIcon(ViewIcon);
export const FileText = createIcon(File01Icon);
export const Package = createIcon(Package01Icon);
export const ShoppingCart = createIcon(ShoppingCart01Icon);
export const TrendingUp = createIcon(ChartIncreaseIcon);
export const Users = createIcon(UserGroupIcon);
export const AlertTriangle = createIcon(Alert01Icon);
export const BadgeCheck = createIcon(CheckmarkBadge01Icon);
export const CircleHelp = createIcon(HelpCircleIcon);
export const ClipboardList = createIcon(ClipboardIcon);
export const Database = createIcon(Database01Icon);
export const File = createIcon(File01Icon);
export const Settings = createIcon(Settings01Icon);
export const Settings2 = createIcon(Settings01Icon);
export const ChevronRight = createIcon(ArrowRight01Icon);
export const ArrowDown = createIcon(ArrowDown01Icon);
export const ArrowUp = createIcon(ArrowUp01Icon);
export const ChevronsUpDown = createIcon(ArrowUpDownIcon);
export const EyeOff = createIcon(ViewOffIcon);
export const ChevronLeft = createIcon(ArrowLeft01Icon);
export const ChevronsLeft = createIcon(ArrowLeftDoubleIcon);
export const ChevronsRight = createIcon(ArrowRightDoubleIcon);
export const XIcon = createIcon(Cancel01Icon);
export const GripVerticalIcon = createIcon(DragDropVerticalIcon);
export const ChevronDownIcon = createIcon(ArrowDown01Icon);
export const ChevronUpIcon = createIcon(ArrowUp01Icon);
export const CheckIcon = createIcon(CheckmarkCircle01Icon);
export const CircleIcon = createIcon(CircleIconData);
export const PanelLeftIcon = createIcon(PanelLeftIconData);
export const SearchIcon = createIcon(Search01Icon);
export const MinusIcon = createIcon(MinusSignIcon);
export const Upload = createIcon(Upload01Icon);
export const Lock = createIcon(LockIcon);
export const Gift = createIcon(GiftIcon);
export const FolderTree = createIcon(Folder01Icon);
export const Truck = createIcon(TruckIcon);

// Search dialog & sonner
export const Forklift = createIcon(TruckIcon);
export const Gauge = createIcon(DashboardSpeed01Icon);
export const GraduationCap = createIcon(GraduationScrollIcon);
export const CircleCheckIcon = createIcon(CheckmarkCircle01Icon);
export const TriangleAlertIcon = createIcon(Alert01Icon);
export const OctagonXIcon = createIcon(Cancel01Icon);
export const InfoIcon = createIcon(InformationCircleIcon);
export const ChevronLeftIcon = createIcon(ArrowLeft01Icon);
export const ChevronRightIcon = createIcon(ArrowRight01Icon);
export const MoreHorizontalIcon = createIcon(MoreHorizontalIconData);

// Re-export type for nav items that expect LucideIcon
export type LucideIcon = React.ComponentType<IconProps>;

// Sidebar icon: accepts isActive to show outline vs fill (same Hugeicons icon, two styles)
export type SidebarIconComponent = React.ComponentType<IconProps & { isActive?: boolean }>;

// Sidebar fill icons (optional). When you have Hugeicons Pro, in your root layout run:
// import { registerSidebarFillIcons } from "@/components/icons";
// try { registerSidebarFillIcons(require("@hugeicons-pro/core-solid-rounded")); } catch {}
let _sidebarFillIcons: Record<string, HugeiconsIconData> = {};

export function registerSidebarFillIcons(icons: Record<string, HugeiconsIconData>) {
  _sidebarFillIcons = icons;
}

export function getSidebarIcons() {
  const f = _sidebarFillIcons;
  return {
    LayoutDashboard: createSidebarIcon(DashboardSquare01Icon, f.DashboardSquare01Icon),
    ShoppingCart: createSidebarIcon(ShoppingCart01Icon, f.ShoppingCart01Icon),
    Package: createSidebarIcon(Package01Icon, f.Package01Icon),
    FolderTree: createSidebarIcon(Folder01Icon, f.Folder01Icon),
    PanelLeft: createSidebarIcon(PanelLeftIconData, f.PanelLeftIcon),
    Users: createSidebarIcon(UserGroupIcon, f.UserGroupIcon),
    Gift: createSidebarIcon(GiftIcon, f.GiftIcon),
    ChartBar: createSidebarIcon(ChartColumnIcon, f.ChartColumnIcon),
    Settings: createSidebarIcon(Settings01Icon, f.Settings01Icon),
    Truck: createSidebarIcon(TruckIcon, f.TruckIcon),
  };
}
