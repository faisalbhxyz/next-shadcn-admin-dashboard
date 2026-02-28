import type { Prisma } from "@prisma/client";

/**
 * Prisma stores Product.images and ShippingZone.regions as Json in MySQL.
 * Use these helpers to convert to/from string[] at the DB boundary.
 */
export function asStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value.filter((x): x is string => typeof x === "string");
  return [];
}
