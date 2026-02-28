/**
 * Prisma stores Product.images and ShippingZone.regions as Json in MySQL.
 * Use these helpers to convert to/from string[] at the DB boundary.
 * Accepts unknown so callers can pass JSON/unknown from Prisma without unsafe cast.
 */
export function asStringArray(value: unknown): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value.filter((x): x is string => typeof x === "string");
  return [];
}
