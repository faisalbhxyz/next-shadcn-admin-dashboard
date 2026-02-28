import type { ShippingZone } from "./types";

export const shippingZones: ShippingZone[] = [
  { id: "Z1", name: "Dhaka Metro", regions: ["Dhaka", "Gazipur", "Narayanganj"], price: 80, freeAbove: 1500 },
  { id: "Z2", name: "Other Divisions", regions: ["Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"], price: 150, freeAbove: 3000 },
  { id: "Z3", name: "Remote Areas", regions: ["Remote"], price: 250, freeAbove: 5000 },
];
