import type { OrderStatus } from "@/data/ecommerce/types";
import { prisma } from "@/lib/prisma";
import { asStringArray } from "@/lib/prisma-json";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status, updatedAt: new Date() },
    include: { customer: true, items: true },
  });
  return {
    id: order.id,
    customerId: order.customerId,
    customerName: order.customer.name,
    customerEmail: order.customer.email,
    items: order.items.map((i) => ({
      productId: i.productId ?? "",
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
    })),
    total: order.total,
    discount: order.discount ?? undefined,
    couponCode: order.couponCode ?? undefined,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    shippingAddress: order.shippingAddress,
  };
}

interface ProductInput {
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  stock: number;
  lowStockThreshold: number;
  sku: string;
  isActive: boolean;
  images?: string[];
}

export async function createProduct(input: ProductInput) {
  const slug = input.name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  const product = await prisma.product.create({
    data: {
      name: input.name,
      slug: `${slug}-${Date.now()}`,
      description: input.description,
      price: input.price,
      compareAtPrice: input.compareAtPrice && input.compareAtPrice > 0 ? input.compareAtPrice : null,
      categoryId: input.categoryId,
      stock: input.stock,
      lowStockThreshold: input.lowStockThreshold,
      images: input.images ?? ["/placeholder.svg"],
      sku: input.sku,
      isActive: input.isActive,
    },
    include: { category: true },
  });
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    images: asStringArray(product.images),
    sku: product.sku,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput> & { categoryName?: string },
) {
  const data: Parameters<typeof prisma.product.update>[0]["data"] = {};
  if (input.name != null) data.name = input.name;
  if (input.description != null) data.description = input.description;
  if (input.price != null) data.price = input.price;
  if (input.compareAtPrice != null) data.compareAtPrice = input.compareAtPrice || null;
  if (input.categoryId != null) data.categoryId = input.categoryId;
  if (input.stock != null) data.stock = input.stock;
  if (input.lowStockThreshold != null) data.lowStockThreshold = input.lowStockThreshold;
  if (input.sku != null) data.sku = input.sku;
  if (input.isActive != null) data.isActive = input.isActive;
  if (input.images != null) data.images = input.images;

  const product = await prisma.product.update({
    where: { id },
    data,
    include: { category: true },
  });
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    images: asStringArray(product.images),
    sku: product.sku,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });
  return { ok: true };
}

interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  image?: string;
  parentId?: string | null;
  isActive: boolean;
}

export async function createCategory(input: CategoryInput) {
  const category = await prisma.category.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      image: input.image,
      parentId: input.parentId ?? null,
      isActive: input.isActive,
    },
  });
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image ?? undefined,
    parentId: category.parentId,
    productCount: 0,
    isActive: category.isActive,
  };
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
) {
  const category = await prisma.category.update({
    where: { id },
    data: {
      ...(input.name != null && { name: input.name }),
      ...(input.slug != null && { slug: input.slug }),
      ...(input.description != null && { description: input.description }),
      ...(input.image !== undefined && { image: input.image }),
      ...(input.parentId !== undefined && { parentId: input.parentId }),
      ...(input.isActive != null && { isActive: input.isActive }),
    },
    include: { _count: { select: { products: true } } },
  });
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image: category.image ?? undefined,
    parentId: category.parentId,
    productCount: category._count.products,
    isActive: category.isActive,
  };
}

export async function deleteCategory(id: string) {
  await prisma.category.delete({ where: { id } });
  return { ok: true };
}

interface BannerInput {
  title: string;
  image: string;
  link?: string | null;
  sortOrder?: number;
  isActive: boolean;
}

export async function createBanner(input: BannerInput) {
  const banner = await prisma.banner.create({
    data: {
      title: input.title,
      image: input.image,
      link: input.link ?? null,
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive,
    },
  });
  return {
    id: banner.id,
    title: banner.title,
    image: banner.image,
    link: banner.link ?? undefined,
    sortOrder: banner.sortOrder,
    isActive: banner.isActive,
    createdAt: banner.createdAt.toISOString(),
    updatedAt: banner.updatedAt.toISOString(),
  };
}

export async function updateBanner(id: string, input: Partial<BannerInput>) {
  const banner = await prisma.banner.update({
    where: { id },
    data: {
      ...(input.title != null && { title: input.title }),
      ...(input.image != null && { image: input.image }),
      ...(input.link !== undefined && { link: input.link ?? null }),
      ...(input.sortOrder != null && { sortOrder: input.sortOrder }),
      ...(input.isActive != null && { isActive: input.isActive }),
    },
  });
  return {
    id: banner.id,
    title: banner.title,
    image: banner.image,
    link: banner.link ?? undefined,
    sortOrder: banner.sortOrder,
    isActive: banner.isActive,
    createdAt: banner.createdAt.toISOString(),
    updatedAt: banner.updatedAt.toISOString(),
  };
}

export async function deleteBanner(id: string) {
  await prisma.banner.delete({ where: { id } });
  return { ok: true };
}

export async function updateProductStock(id: string, stock: number) {
  const product = await prisma.product.update({
    where: { id },
    data: { stock, updatedAt: new Date() },
    include: { category: true },
  });
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function updateSettings(input: {
  siteName?: string;
  currency?: string;
  lowStockAlertThreshold?: number;
  paymentGateways?: { id: string; name: string; enabled: boolean }[];
}) {
  const existing = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const data = {
    ...(input.siteName != null && { siteName: input.siteName }),
    ...(input.currency != null && { currency: input.currency }),
    ...(input.lowStockAlertThreshold != null && {
      lowStockAlertThreshold: input.lowStockAlertThreshold,
    }),
    ...(input.paymentGateways != null && { paymentGateways: input.paymentGateways as object }),
  };
  if (existing) {
    await prisma.siteSettings.update({ where: { id: 1 }, data });
  } else {
    await prisma.siteSettings.create({
      data: {
        id: 1,
        siteName: input.siteName ?? "MOASS Store",
        currency: input.currency ?? "BDT",
        lowStockAlertThreshold: input.lowStockAlertThreshold ?? 10,
        paymentGateways: (input.paymentGateways ?? []) as object,
      },
    });
  }
  const { getSettings } = await import("./queries");
  return getSettings();
}

interface CouponInput {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrder?: number;
  maxUses: number;
  usedCount: number;
  validFrom: string | Date;
  validTo: string | Date;
  isActive: boolean;
}

function toDateOnly(v: string | Date) {
  if (v instanceof Date) return v;
  // Accept YYYY-MM-DD
  const d = new Date(`${v}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? new Date(v) : d;
}

export async function createCoupon(input: CouponInput) {
  const row = await prisma.coupon.create({
    data: {
      code: input.code,
      type: input.type,
      value: input.value,
      minOrder: input.minOrder ?? null,
      maxUses: input.maxUses,
      usedCount: input.usedCount,
      validFrom: toDateOnly(input.validFrom),
      validTo: toDateOnly(input.validTo),
      isActive: input.isActive,
    },
  });
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: row.value,
    minOrder: row.minOrder ?? undefined,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    validFrom: row.validFrom.toISOString().slice(0, 10),
    validTo: row.validTo.toISOString().slice(0, 10),
    isActive: row.isActive,
  };
}

export async function updateCoupon(id: string, input: Partial<CouponInput>) {
  const row = await prisma.coupon.update({
    where: { id },
    data: {
      ...(input.code != null && { code: input.code }),
      ...(input.type != null && { type: input.type }),
      ...(input.value != null && { value: input.value }),
      ...(input.minOrder !== undefined && { minOrder: input.minOrder ?? null }),
      ...(input.maxUses != null && { maxUses: input.maxUses }),
      ...(input.usedCount != null && { usedCount: input.usedCount }),
      ...(input.validFrom != null && { validFrom: toDateOnly(input.validFrom) }),
      ...(input.validTo != null && { validTo: toDateOnly(input.validTo) }),
      ...(input.isActive != null && { isActive: input.isActive }),
    },
  });
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: row.value,
    minOrder: row.minOrder ?? undefined,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    validFrom: row.validFrom.toISOString().slice(0, 10),
    validTo: row.validTo.toISOString().slice(0, 10),
    isActive: row.isActive,
  };
}

export async function deleteCoupon(id: string) {
  await prisma.coupon.delete({ where: { id } });
  return { ok: true };
}

/** Validate coupon for storefront: returns discount amount (integer) or error message. */
export async function validateCoupon(
  code: string,
  subtotal: number,
): Promise<{ valid: true; discount: number; code: string } | { valid: false; message: string }> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false, message: "Code is required" };

  const coupon = await prisma.coupon.findFirst({
    where: { code: { equals: normalized, mode: "insensitive" } },
  });
  if (!coupon) return { valid: false, message: "Invalid coupon code" };
  if (!coupon.isActive) return { valid: false, message: "This coupon is not active" };

  const now = new Date();
  const from = new Date(coupon.validFrom);
  const to = new Date(coupon.validTo);
  if (now < from) return { valid: false, message: "Coupon is not yet valid" };
  if (now > to) return { valid: false, message: "Coupon has expired" };
  if (coupon.usedCount >= coupon.maxUses) return { valid: false, message: "Coupon usage limit reached" };

  const minOrder = coupon.minOrder ?? 0;
  if (subtotal < minOrder) {
    return {
      valid: false,
      message: minOrder > 0 ? `Minimum order amount is ${minOrder}` : "Invalid order amount",
    };
  }

  let discount: number;
  if (coupon.type === "percentage") {
    discount = Math.floor((subtotal * coupon.value) / 100);
  } else {
    discount = coupon.value;
  }
  discount = Math.min(discount, subtotal);
  return { valid: true, discount, code: coupon.code };
}

/** Increment usedCount for a coupon by code (call after order is placed). */
export async function incrementCouponUsedCount(code: string): Promise<void> {
  const coupon = await prisma.coupon.findFirst({
    where: { code: { equals: code.trim(), mode: "insensitive" } },
  });
  if (coupon) {
    await prisma.coupon.update({
      where: { id: coupon.id },
      data: { usedCount: coupon.usedCount + 1 },
    });
  }
}

interface CreateOrderItemInput {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface CreateOrderInput {
  customer: { name: string; email: string; phone: string };
  items: CreateOrderItemInput[];
  shippingAddress: string;
  couponCode?: string;
}

export async function createOrder(input: CreateOrderInput) {
  const { customer: cust, items, shippingAddress, couponCode } = input;

  let discount = 0;
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (couponCode && couponCode.trim()) {
    const result = await validateCoupon(couponCode.trim(), subtotal);
    if (result.valid) discount = result.discount;
  }

  const total = Math.max(0, subtotal - discount);

  let customer = await prisma.customer.findUnique({
    where: { email: cust.email.toLowerCase() },
  });
  if (!customer) {
    customer = await prisma.customer.create({
      data: {
        name: cust.name,
        email: cust.email.toLowerCase(),
        phone: cust.phone || "",
      },
    });
  } else {
    await prisma.customer.update({
      where: { id: customer.id },
      data: { name: cust.name, phone: cust.phone || customer.phone },
    });
  }

  const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const order = await prisma.order.create({
    data: {
      orderNumber,
      customerId: customer.id,
      total,
      discount: discount > 0 ? discount : null,
      couponCode: discount > 0 ? (input.couponCode ?? null) : null,
      status: "pending",
      shippingAddress,
      items: {
        create: items.map((i) => ({
          productId: i.productId || null,
          name: i.name,
          quantity: i.quantity,
          price: i.price,
          image: i.image ?? null,
        })),
      },
    },
    include: { customer: true, items: true },
  });

  if (discount > 0 && input.couponCode) {
    await incrementCouponUsedCount(input.couponCode);
  }

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    customerName: order.customer.name,
    customerEmail: order.customer.email,
    items: order.items.map((i) => ({
      productId: i.productId ?? "",
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image ?? undefined,
    })),
    total: order.total,
    discount: order.discount ?? undefined,
    couponCode: order.couponCode ?? undefined,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    shippingAddress: order.shippingAddress,
  };
}

interface ShippingZoneInput {
  name: string;
  regions: string[];
  price: number;
  freeAbove?: number;
}

export async function createShippingZone(input: ShippingZoneInput) {
  const row = await prisma.shippingZone.create({
    data: {
      name: input.name,
      regions: input.regions,
      price: input.price,
      freeAbove: input.freeAbove ?? null,
    },
  });
  return {
    id: row.id,
    name: row.name,
    regions: asStringArray(row.regions),
    price: row.price,
    freeAbove: row.freeAbove ?? undefined,
  };
}

export async function updateShippingZone(id: string, input: Partial<ShippingZoneInput>) {
  const row = await prisma.shippingZone.update({
    where: { id },
    data: {
      ...(input.name != null && { name: input.name }),
      ...(input.regions != null && { regions: input.regions }),
      ...(input.price != null && { price: input.price }),
      ...(input.freeAbove !== undefined && { freeAbove: input.freeAbove ?? null }),
    },
  });
  return {
    id: row.id,
    name: row.name,
    regions: asStringArray(row.regions),
    price: row.price,
    freeAbove: row.freeAbove ?? undefined,
  };
}

export async function deleteShippingZone(id: string) {
  await prisma.shippingZone.delete({ where: { id } });
  return { ok: true };
}

interface CustomerInput {
  name: string;
  email: string;
  phone: string;
}

export async function createCustomer(input: CustomerInput) {
  const row = await prisma.customer.create({
    data: { name: input.name, email: input.email, phone: input.phone },
  });
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    ordersCount: 0,
    totalSpent: 0,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function updateCustomer(id: string, input: Partial<CustomerInput>) {
  await prisma.customer.update({
    where: { id },
    data: {
      ...(input.name != null && { name: input.name }),
      ...(input.email != null && { email: input.email }),
      ...(input.phone != null && { phone: input.phone }),
    },
  });
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      _count: { select: { orders: true } },
      orders: { select: { total: true, discount: true } },
    },
  });
  if (!customer) throw new Error("Customer not found");
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    ordersCount: customer._count.orders,
    totalSpent: customer.orders.reduce((s, o) => s + (o.total - (o.discount ?? 0)), 0),
    createdAt: customer.createdAt.toISOString(),
  };
}

export async function deleteCustomer(id: string) {
  await prisma.customer.delete({ where: { id } });
  return { ok: true };
}

export async function deleteOrder(id: string) {
  await prisma.order.delete({ where: { id } });
  return { ok: true };
}
