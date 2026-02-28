import type { Coupon } from "./types";

export const coupons: Coupon[] = [
  { id: "CP1", code: "SAVE10", type: "percentage", value: 10, minOrder: 1000, maxUses: 100, usedCount: 45, validFrom: "2025-01-01", validTo: "2025-12-31", isActive: true },
  { id: "CP2", code: "FLAT500", type: "fixed", value: 500, minOrder: 2000, maxUses: 50, usedCount: 12, validFrom: "2025-02-01", validTo: "2025-03-31", isActive: true },
  { id: "CP3", code: "WELCOME20", type: "percentage", value: 20, maxUses: 200, usedCount: 89, validFrom: "2025-01-01", validTo: "2025-06-30", isActive: false },
];
