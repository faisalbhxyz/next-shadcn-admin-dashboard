import type { Customer } from "./types";

export const customers: Customer[] = [
  { id: "C1", name: "Rahim Ahmed", email: "rahim@example.com", phone: "+880 1712345678", ordersCount: 2, totalSpent: 12384, createdAt: "2024-06-01T00:00:00Z" },
  { id: "C2", name: "Karim Hossain", email: "karim@example.com", phone: "+880 1812345678", ordersCount: 1, totalSpent: 2499, createdAt: "2025-01-15T00:00:00Z" },
  { id: "C3", name: "Fatima Khan", email: "fatima@example.com", phone: "+880 1912345678", ordersCount: 1, totalSpent: 3997, createdAt: "2025-02-10T00:00:00Z" },
  { id: "C4", name: "Ayesha Rahman", email: "ayesha@example.com", phone: "+880 1612345678", ordersCount: 1, totalSpent: 1994, createdAt: "2025-02-20T00:00:00Z" },
];
