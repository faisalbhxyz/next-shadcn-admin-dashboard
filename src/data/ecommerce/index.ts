export * from "./types";
export { orders } from "./orders";
export { products } from "./products";
export { categories } from "./categories";
export { customers } from "./customers";
export { coupons } from "./coupons";
export { shippingZones } from "./shipping";
export { siteSettings } from "./settings";

// Dashboard stats (derived)
import { orders } from "./orders";
import { products } from "./products";
import { customers } from "./customers";

export const dashboardStats = {
  totalOrders: orders.length,
  totalRevenue: orders.reduce((s, o) => s + (o.total - (o.discount ?? 0)), 0),
  pendingOrders: orders.filter((o) => o.status === "pending" || o.status === "processing").length,
  totalCustomers: customers.length,
  lowStockProducts: products.filter((p) => p.stock <= p.lowStockThreshold).length,
};

// Last 6 months revenue + order count for charts
export const revenueChartData = [
  { date: "2024-09", revenue: 12500, orders: 4 },
  { date: "2024-10", revenue: 18200, orders: 6 },
  { date: "2024-11", revenue: 22100, orders: 8 },
  { date: "2024-12", revenue: 19500, orders: 7 },
  { date: "2025-01", revenue: 28400, orders: 10 },
  { date: "2025-02", revenue: 26875, orders: 5 },
];
