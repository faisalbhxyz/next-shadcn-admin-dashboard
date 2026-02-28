import type { SiteSettings } from "./types";

export const siteSettings: SiteSettings = {
  siteName: "MOASS Store",
  currency: "BDT",
  lowStockAlertThreshold: 10,
  paymentGateways: [
    { id: "cod", name: "Cash on Delivery", enabled: true },
    { id: "bkash", name: "bKash", enabled: true },
    { id: "nagad", name: "Nagad", enabled: true },
    { id: "card", name: "Card / Bank", enabled: false },
  ],
};
