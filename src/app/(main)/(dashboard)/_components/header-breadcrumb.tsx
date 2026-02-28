"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { FileText } from "@/components/icons";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  ecommerce: "E-Commerce",
  orders: "Orders",
  order: "Order",
  products: "Products",
  product: "Product",
  categories: "Categories",
  category: "Category",
  customers: "Customers",
  customer: "Customer",
  coupons: "Coupons",
  coupon: "Coupon",
  inventory: "Inventory",
  shipping: "Shipping",
  reports: "Reports",
  settings: "Settings",
  calendar: "Calendar",
  new: "New",
  edit: "Edit",
};

function getSegmentLabel(segment: string, prevSegment?: string): string {
  if (segment in SEGMENT_LABELS) return SEGMENT_LABELS[segment];
  // Dynamic ID: show as "Order #id", "Product #id", etc. based on parent
  if (prevSegment && /^[a-zA-Z0-9-_]+$/.test(segment)) {
    const parentLabel = SEGMENT_LABELS[prevSegment] ?? prevSegment;
    return `${parentLabel} #${segment}`;
  }
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export function HeaderBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const relevant = segments;

  if (relevant.length === 0) {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/" className="flex items-center gap-1.5">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <span>Overview</span>
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  // Show only last two segments for a compact breadcrumb (e.g. "Orders ▸ Order #2456")
  const showFrom = relevant.length > 2 ? relevant.length - 2 : 0;
  const items = relevant.slice(showFrom).map((segment, i) => {
    const actualIndex = showFrom + i;
    const isLast = actualIndex === relevant.length - 1;
    const prevSegment = actualIndex > 0 ? relevant[actualIndex - 1] : undefined;
    const label = getSegmentLabel(segment, prevSegment);
    const href = "/" + relevant.slice(0, actualIndex + 1).join("/");
    return { segment, label, href, isLast };
  });

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/" className="flex items-center gap-1.5">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {items.map((item, i) => (
          <span key={item.href} className="flex items-center gap-1.5">
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {item.isLast ? (
                <BreadcrumbPage className="flex items-center gap-1.5">
                  {item.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={item.href}>{item.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </span>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
