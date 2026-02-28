export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  shippingAddress: string;
  couponCode?: string;
  discount?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  categoryName: string;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  sku: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  parentId: string | null;
  productCount: number;
  isActive: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrder?: number;
  maxUses: number;
  usedCount: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
}

export interface ShippingZone {
  id: string;
  name: string;
  regions: string[];
  price: number;
  freeAbove?: number;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  siteName: string;
  currency: string;
  lowStockAlertThreshold: number;
  paymentGateways: { id: string; name: string; enabled: boolean }[];
}

export type HomepageSectionMode = "auto" | "manual" | "hybrid";

export interface HomepageSection {
  id: string;
  sectionKey: string;
  title: string;
  icon: string;
  mode: HomepageSectionMode;
  isActive: boolean;
  maxItems: number;
  autoDays: number;
  autoCategory: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  pinnedCount?: number;
  pinnedProducts?: SectionPinnedProduct[];
}

export interface SectionPinnedProduct {
  id: string;
  sectionId: string;
  productId: string;
  sortOrder: number;
  createdAt: string;
  product?: Product;
}

export type ResolvedProductSource = "pinned" | "auto";

export interface ResolvedSectionProduct {
  product: Product;
  source: ResolvedProductSource;
}
