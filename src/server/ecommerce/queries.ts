import type { Banner, Category, Coupon, Customer, Order, Product, ShippingZone, SiteSettings } from "@/data/ecommerce/types";
import { prisma } from "@/lib/prisma";
import { asStringArray } from "@/lib/prisma-json";

const hasDatabase = () => Boolean(process.env.DATABASE_URL);

function iso(d: Date) {
  return d.toISOString();
}

async function withDb<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDatabase()) return fallback;
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

function emptyOverview() {
  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(d.toISOString().slice(0, 7));
  }
  return {
    stats: {
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      totalCustomers: 0,
      lowStockProducts: 0,
    },
    revenueChartData: months.map((m) => ({ date: m, revenue: 0, orders: 0 })),
  };
}

export async function getEcommerceOverview() {
  return withDb(inner, emptyOverview());

  async function inner() {
  const [orders, customersCount, products] = await Promise.all([
    prisma.order.findMany({
      select: { total: true, discount: true, status: true, createdAt: true },
    }),
    prisma.customer.count(),
    prisma.product.findMany({ select: { stock: true, lowStockThreshold: true } }),
  ]);

  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((s, o) => s + (o.total - (o.discount ?? 0)), 0);
  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "processing").length;

  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(d.toISOString().slice(0, 7));
  }

  const revenueByMonth: Record<string, { revenue: number; orders: number }> = Object.fromEntries(
    months.map((m) => [m, { revenue: 0, orders: 0 }]),
  );

  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 7);
    if (!revenueByMonth[key]) continue;
    revenueByMonth[key].revenue += o.total - (o.discount ?? 0);
    revenueByMonth[key].orders += 1;
  }

  const revenueChartData = months.map((m) => ({ date: m, ...revenueByMonth[m] }));

  return {
    stats: {
      totalOrders,
      totalRevenue,
      pendingOrders,
      totalCustomers: customersCount,
      lowStockProducts: lowStockCount,
    },
    revenueChartData,
  };
  }
}

export async function getOrders(): Promise<Order[]> {
  return withDb(inner, []);
  async function inner(): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    include: {
      customer: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((o) => ({
    id: o.id,
    customerId: o.customerId,
    customerName: o.customer.name,
    customerEmail: o.customer.email,
    items: o.items.map((i) => ({
      productId: i.productId ?? "",
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
    })),
    total: o.total,
    discount: o.discount ?? undefined,
    couponCode: o.couponCode ?? undefined,
    status: o.status,
    createdAt: iso(o.createdAt),
    updatedAt: iso(o.updatedAt),
    shippingAddress: o.shippingAddress,
  }));
  }
}

export async function getOrderById(id: string): Promise<Order | null> {
  return withDb(() => inner(id), null);
  async function inner(id: string): Promise<Order | null> {
  const o = await prisma.order.findUnique({
    where: { id },
    include: { customer: true, items: true },
  });
  if (!o) return null;
  return {
    id: o.id,
    customerId: o.customerId,
    customerName: o.customer.name,
    customerEmail: o.customer.email,
    items: o.items.map((i) => ({
      productId: i.productId ?? "",
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
    })),
    total: o.total,
    discount: o.discount ?? undefined,
    couponCode: o.couponCode ?? undefined,
    status: o.status,
    createdAt: iso(o.createdAt),
    updatedAt: iso(o.updatedAt),
    shippingAddress: o.shippingAddress,
  };
  }
}

export async function getProducts(): Promise<Product[]> {
  return withDb(inner, []);
  async function inner(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? undefined,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold,
    images: asStringArray(p.images),
    sku: p.sku,
    isActive: p.isActive,
    createdAt: iso(p.createdAt),
    updatedAt: iso(p.updatedAt),
  }));
  }
}

export type GetProductsForStoreOptions = {
  activeOnly?: boolean;
  categoryId?: string;
  limit?: number;
};

export async function getProductsForStore(
  options?: GetProductsForStoreOptions,
): Promise<Product[]> {
  return withDb(inner, []);
  async function inner(): Promise<Product[]> {
    const where: { isActive?: boolean; categoryId?: string } = {};
    if (options?.activeOnly !== false) where.isActive = true;
    if (options?.categoryId) where.categoryId = options.categoryId;
    const take = Math.min(options?.limit ?? 100, 100);
    const rows = await prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { updatedAt: "desc" },
      take,
    });
    return rows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice ?? undefined,
      categoryId: p.categoryId,
      categoryName: p.category.name,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      images: asStringArray(p.images),
      sku: p.sku,
      isActive: p.isActive,
      createdAt: iso(p.createdAt),
      updatedAt: iso(p.updatedAt),
    }));
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  return withDb(inner, null);
  async function inner(): Promise<Product | null> {
    const p = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!p) return null;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice ?? undefined,
      categoryId: p.categoryId,
      categoryName: p.category.name,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      images: asStringArray(p.images),
      sku: p.sku,
      isActive: p.isActive,
      createdAt: iso(p.createdAt),
      updatedAt: iso(p.updatedAt),
    };
  }
}

export async function getCategories(): Promise<Category[]> {
  return withDb(inner, []);
  async function inner(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image: c.image ?? undefined,
    parentId: c.parentId,
    isActive: c.isActive,
    productCount: c._count.products,
  }));
  }
}

export async function getBanners(): Promise<Banner[]> {
  return withDb(inner, []);
  async function inner(): Promise<Banner[]> {
    const rows = await prisma.banner.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return rows.map((b) => ({
      id: b.id,
      title: b.title,
      image: b.image,
      link: b.link ?? undefined,
      sortOrder: b.sortOrder,
      isActive: b.isActive,
      createdAt: iso(b.createdAt),
      updatedAt: iso(b.updatedAt),
    }));
  }
}

export async function getCustomers(): Promise<Customer[]> {
  return withDb(inner, []);
  async function inner(): Promise<Customer[]> {
  const rows = await prisma.customer.findMany({
    include: {
      _count: { select: { orders: true } },
      orders: { select: { total: true, discount: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    ordersCount: c._count.orders,
    totalSpent: c.orders.reduce((s, o) => s + (o.total - (o.discount ?? 0)), 0),
    createdAt: iso(c.createdAt),
  }));
  }
}

export async function getCustomerById(id: string) {
  return withDb(() => inner(id), null);
  async function inner(id: string) {
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) return null;
  const orders = await prisma.order.findMany({
    where: { customerId: id },
    include: { customer: true, items: true },
    orderBy: { createdAt: "desc" },
  });
  return {
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      ordersCount: orders.length,
      totalSpent: orders.reduce((s, o) => s + (o.total - (o.discount ?? 0)), 0),
      createdAt: iso(customer.createdAt),
    } satisfies Customer,
    orders: orders.map((o) => ({
      id: o.id,
      customerId: o.customerId,
      customerName: o.customer.name,
      customerEmail: o.customer.email,
      items: o.items.map((i) => ({
        productId: i.productId ?? "",
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        image: i.image ?? undefined,
      })),
      total: o.total,
      discount: o.discount ?? undefined,
      couponCode: o.couponCode ?? undefined,
      status: o.status,
      createdAt: iso(o.createdAt),
      updatedAt: iso(o.updatedAt),
      shippingAddress: o.shippingAddress,
    })) satisfies Order[],
  };
  }
}

export async function getCoupons(): Promise<Coupon[]> {
  return withDb(inner, []);
  async function inner(): Promise<Coupon[]> {
  const rows = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((c) => ({
    id: c.id,
    code: c.code,
    type: c.type,
    value: c.value,
    minOrder: c.minOrder ?? undefined,
    maxUses: c.maxUses,
    usedCount: c.usedCount,
    validFrom: c.validFrom.toISOString().slice(0, 10),
    validTo: c.validTo.toISOString().slice(0, 10),
    isActive: c.isActive,
  }));
  }
}

export async function getShippingZones(): Promise<ShippingZone[]> {
  return withDb(inner, []);
  async function inner(): Promise<ShippingZone[]> {
  const rows = await prisma.shippingZone.findMany({ orderBy: { name: "asc" } });
  return rows.map((z) => ({
    id: z.id,
    name: z.name,
    regions: asStringArray(z.regions),
    price: z.price,
    freeAbove: z.freeAbove ?? undefined,
  }));
  }
}

function emptyReportsData() {
  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(d.toISOString().slice(0, 7));
  }
  return {
    revenueChartData: months.map((m) => ({ date: m, revenue: 0, orders: 0 })),
    topProductsWithQty: [],
  };
}

export async function getReportsData() {
  return withDb(inner, emptyReportsData());
  async function inner() {
  const [orders, products] = await Promise.all([
    prisma.order.findMany({ include: { items: true } }),
    prisma.product.findMany(),
  ]);
  const productCount: Record<string, number> = {};
  for (const order of orders) {
    for (const item of order.items) {
      if (item.productId) {
        productCount[item.productId] = (productCount[item.productId] ?? 0) + item.quantity;
      }
    }
  }
  const topProductIds = Object.entries(productCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([id]) => id);
  const topProductsWithQty = topProductIds
    .map((id) => {
      const product = products.find((p) => p.id === id);
      return product ? { product, quantity: productCount[id] ?? 0 } : null;
    })
    .filter((x): x is { product: (typeof products)[0]; quantity: number } => x != null);

  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(d.toISOString().slice(0, 7));
  }
  const revenueByMonth: Record<string, { revenue: number; orders: number }> = Object.fromEntries(
    months.map((m) => [m, { revenue: 0, orders: 0 }]),
  );
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 7);
    if (revenueByMonth[key]) {
      revenueByMonth[key].revenue += o.total - (o.discount ?? 0);
      revenueByMonth[key].orders += 1;
    }
  }
  const revenueChartData = months.map((m) => ({ date: m, ...revenueByMonth[m] }));

  return {
    revenueChartData,
    topProductsWithQty: topProductsWithQty.map(({ product, quantity }) => ({
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
      },
      quantity,
    })),
  };
  }
}

const defaultSettings: SiteSettings = {
  siteName: "MOASS Store",
  currency: "BDT",
  lowStockAlertThreshold: 10,
  paymentGateways: [],
};

export async function getSettings(): Promise<SiteSettings> {
  return withDb(inner, defaultSettings);
  async function inner(): Promise<SiteSettings> {
  const s = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (!s) {
    // Create a default settings row if missing
    const created = await prisma.siteSettings.create({
      data: {
        id: 1,
        siteName: "MOASS Store",
        currency: "BDT",
        lowStockAlertThreshold: 10,
        paymentGateways: [],
      },
    });
    return {
      siteName: created.siteName,
      currency: created.currency,
      lowStockAlertThreshold: created.lowStockAlertThreshold,
      paymentGateways: (created.paymentGateways as any) ?? [],
    };
  }
  return {
    siteName: s.siteName,
    currency: s.currency,
    lowStockAlertThreshold: s.lowStockAlertThreshold,
    paymentGateways: (s.paymentGateways as any) ?? [],
  };
  }
}

