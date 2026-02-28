import type {
  HomepageSection,
  HomepageSectionMode,
  Product,
  ResolvedSectionProduct,
  SectionPinnedProduct,
} from "@/data/ecommerce/types";
import { prisma } from "@/lib/prisma";
import { asStringArray } from "@/lib/prisma-json";

const iso = (d: Date) => d.toISOString();

function toProduct(p: { id: string; name: string; slug: string; description: string; price: number; compareAtPrice: number | null; categoryId: string; category: { name: string }; stock: number; lowStockThreshold: number; images: unknown; sku: string; isActive: boolean; createdAt: Date; updatedAt: Date }): Product {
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

export async function getHomepageSections(): Promise<HomepageSection[]> {
  const rows = await prisma.homepageSection.findMany({
    include: {
      pinnedProducts: { include: { product: { include: { category: true } } }, orderBy: { sortOrder: "asc" } },
    },
    orderBy: { displayOrder: "asc" },
  });
  return rows.map((s) => ({
    id: s.id,
    sectionKey: s.sectionKey,
    title: s.title,
    icon: s.icon,
    mode: s.mode as HomepageSectionMode,
    isActive: s.isActive,
    maxItems: s.maxItems,
    autoDays: s.autoDays,
    autoCategory: s.autoCategory,
    displayOrder: s.displayOrder,
    createdAt: iso(s.createdAt),
    updatedAt: iso(s.updatedAt),
    pinnedCount: s.pinnedProducts.length,
    pinnedProducts: s.pinnedProducts.map((pp) => ({
      id: pp.id,
      sectionId: pp.sectionId,
      productId: pp.productId,
      sortOrder: pp.sortOrder,
      createdAt: iso(pp.createdAt),
      product: toProduct(pp.product as any),
    })),
  }));
}

export async function getHomepageSectionByKey(sectionKey: string): Promise<{
  section: HomepageSection;
  products: ResolvedSectionProduct[];
} | null> {
  const section = await prisma.homepageSection.findUnique({
    where: { sectionKey },
    include: {
      pinnedProducts: { include: { product: { include: { category: true } } }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!section) return null;
  const resolved = await resolveSectionProducts(sectionKey);
  const sectionDto: HomepageSection = {
    id: section.id,
    sectionKey: section.sectionKey,
    title: section.title,
    icon: section.icon,
    mode: section.mode as HomepageSectionMode,
    isActive: section.isActive,
    maxItems: section.maxItems,
    autoDays: section.autoDays,
    autoCategory: section.autoCategory,
    displayOrder: section.displayOrder,
    createdAt: iso(section.createdAt),
    updatedAt: iso(section.updatedAt),
    pinnedCount: section.pinnedProducts.length,
    pinnedProducts: section.pinnedProducts.map((pp) => ({
      id: pp.id,
      sectionId: pp.sectionId,
      productId: pp.productId,
      sortOrder: pp.sortOrder,
      createdAt: iso(pp.createdAt),
      product: toProduct(pp.product as any),
    })),
  };
  return { section: sectionDto, products: resolved };
}

export async function resolveSectionProducts(sectionKey: string): Promise<ResolvedSectionProduct[]> {
  const section = await prisma.homepageSection.findUnique({
    where: { sectionKey },
    include: {
      pinnedProducts: { include: { product: { include: { category: true } } }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!section) return [];

  const { mode, maxItems, autoDays, autoCategory } = section;
  const pinned = section.pinnedProducts.map((pp) => ({
    product: toProduct(pp.product as any),
    source: "pinned" as const,
  }));

  if (mode === "manual") {
    return pinned.slice(0, maxItems);
  }

  const pinnedIds = new Set(section.pinnedProducts.map((pp) => pp.productId));
  const since = new Date();
  since.setDate(since.getDate() - autoDays);

  if (mode === "auto") {
    const autoProducts = await getAutoProducts(sectionKey, maxItems, autoDays, autoCategory, []);
    return autoProducts.slice(0, maxItems).map((p) => ({ product: p, source: "auto" as const }));
  }

  // hybrid: pinned first, then auto-fill
  const remaining = maxItems - pinned.length;
  if (remaining <= 0) return pinned.slice(0, maxItems);
  const autoProducts = await getAutoProducts(sectionKey, remaining, autoDays, autoCategory, [...pinnedIds]);
  const autoPart = autoProducts.map((p) => ({ product: p, source: "auto" as const }));
  return [...pinned, ...autoPart];
}

async function getAutoProducts(
  sectionKey: string,
  limit: number,
  autoDays: number,
  autoCategory: string,
  excludeIds: string[],
): Promise<Product[]> {
  const since = new Date();
  since.setDate(since.getDate() - autoDays);
  const whereCategory = autoCategory && autoCategory !== "all" ? { categoryId: autoCategory } : {};

  if (sectionKey === "new_arrivals") {
    const rows = await prisma.product.findMany({
      where: {
        ...whereCategory,
        isActive: true,
        createdAt: { gte: since },
        id: excludeIds.length ? { notIn: excludeIds } : undefined,
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((p) => toProduct(p));
  }

  if (sectionKey === "best_selling" || sectionKey === "featured") {
    const sold = await prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        productId: { not: null },
        order: { createdAt: { gte: since } },
      },
      _sum: { quantity: true },
      orderBy: [{ _sum: { quantity: "desc" } }],
      take: Math.min(100, limit + excludeIds.length + 20),
    });
    const productIds = sold
      .map((s) => s.productId)
      .filter((id): id is string => id != null && !excludeIds.includes(id))
      .slice(0, limit);
    if (productIds.length === 0) return [];
    const rows = await prisma.product.findMany({
      where: { id: { in: productIds }, ...whereCategory, isActive: true },
      include: { category: true },
    });
    const byId = Object.fromEntries(rows.map((p) => [p.id, toProduct(p)]));
    return productIds.map((id) => byId[id]).filter(Boolean);
  }

  return [];
}

export async function createSection(data: {
  sectionKey: string;
  title: string;
  icon: string;
  mode?: HomepageSectionMode;
  maxItems?: number;
  autoDays?: number;
  autoCategory?: string;
  isActive?: boolean;
  displayOrder?: number;
}) {
  const maxOrder = await prisma.homepageSection.aggregate({ _max: { displayOrder: true } });
  const displayOrder = data.displayOrder ?? (maxOrder._max.displayOrder ?? -1) + 1;
  const created = await prisma.homepageSection.create({
    data: {
      sectionKey: data.sectionKey,
      title: data.title,
      icon: data.icon,
      mode: (data.mode ?? "manual") as "auto" | "manual" | "hybrid",
      maxItems: data.maxItems ?? 8,
      autoDays: data.autoDays ?? 30,
      autoCategory: data.autoCategory ?? "all",
      isActive: data.isActive ?? true,
      displayOrder,
    },
    include: {
      pinnedProducts: { include: { product: { include: { category: true } } }, orderBy: { sortOrder: "asc" } },
    },
  });
  return {
    id: created.id,
    sectionKey: created.sectionKey,
    title: created.title,
    icon: created.icon,
    mode: created.mode as HomepageSectionMode,
    isActive: created.isActive,
    maxItems: created.maxItems,
    autoDays: created.autoDays,
    autoCategory: created.autoCategory,
    displayOrder: created.displayOrder,
    createdAt: iso(created.createdAt),
    updatedAt: iso(created.updatedAt),
    pinnedCount: created.pinnedProducts.length,
    pinnedProducts: created.pinnedProducts.map((pp) => ({
      id: pp.id,
      sectionId: pp.sectionId,
      productId: pp.productId,
      sortOrder: pp.sortOrder,
      createdAt: iso(pp.createdAt),
      product: toProduct(pp.product as any),
    })),
  };
}

export async function deleteSection(sectionKey: string) {
  const section = await prisma.homepageSection.findUnique({ where: { sectionKey } });
  if (!section) return false;
  await prisma.homepageSection.delete({ where: { sectionKey } });
  return true;
}

export async function updateSectionSettings(
  sectionKey: string,
  data: { mode?: HomepageSectionMode; maxItems?: number; autoDays?: number; autoCategory?: string; isActive?: boolean },
) {
  const section = await prisma.homepageSection.findUnique({ where: { sectionKey } });
  if (!section) return null;
  const updated = await prisma.homepageSection.update({
    where: { sectionKey },
    data: {
      ...(data.mode != null && { mode: data.mode }),
      ...(data.maxItems != null && { maxItems: data.maxItems }),
      ...(data.autoDays != null && { autoDays: data.autoDays }),
      ...(data.autoCategory != null && { autoCategory: data.autoCategory }),
      ...(data.isActive != null && { isActive: data.isActive }),
    },
    include: {
      pinnedProducts: { include: { product: { include: { category: true } } }, orderBy: { sortOrder: "asc" } },
    },
  });
  return {
    id: updated.id,
    sectionKey: updated.sectionKey,
    title: updated.title,
    icon: updated.icon,
    mode: updated.mode as HomepageSectionMode,
    isActive: updated.isActive,
    maxItems: updated.maxItems,
    autoDays: updated.autoDays,
    autoCategory: updated.autoCategory,
    displayOrder: updated.displayOrder,
    createdAt: iso(updated.createdAt),
    updatedAt: iso(updated.updatedAt),
    pinnedCount: updated.pinnedProducts.length,
  };
}

export async function pinProduct(sectionKey: string, productId: string, sortOrder: number) {
  const section = await prisma.homepageSection.findUnique({ where: { sectionKey } });
  if (!section) return null;
  const existing = await prisma.sectionPinnedProduct.findUnique({
    where: { sectionId_productId: { sectionId: section.id, productId } },
  });
  if (existing) return existing;
  const created = await prisma.sectionPinnedProduct.create({
    data: { sectionId: section.id, productId, sortOrder },
    include: { product: { include: { category: true } } },
  });
  return {
    id: created.id,
    sectionId: created.sectionId,
    productId: created.productId,
    sortOrder: created.sortOrder,
    createdAt: iso(created.createdAt),
    product: toProduct(created.product as any),
  };
}

export async function unpinProduct(sectionKey: string, productId: string) {
  const section = await prisma.homepageSection.findUnique({ where: { sectionKey } });
  if (!section) return false;
  await prisma.sectionPinnedProduct.deleteMany({
    where: { sectionId: section.id, productId },
  });
  return true;
}

export async function getProductSalesCounts(days: number = 90): Promise<Record<string, number>> {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sold = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: { productId: { not: null }, order: { createdAt: { gte: since } } },
    _sum: { quantity: true },
  });
  const out: Record<string, number> = {};
  for (const s of sold) {
    if (s.productId) out[s.productId] = s._sum.quantity ?? 0;
  }
  return out;
}

export async function reorderPins(sectionKey: string, orderedProductIds: string[]) {
  const section = await prisma.homepageSection.findUnique({ where: { sectionKey } });
  if (!section) return false;
  for (let i = 0; i < orderedProductIds.length; i++) {
    await prisma.sectionPinnedProduct.updateMany({
      where: { sectionId: section.id, productId: orderedProductIds[i] },
      data: { sortOrder: i },
    });
  }
  return true;
}
