import type { Category } from "./types";

export const categories: Category[] = [
  { id: "CAT1", name: "Electronics", slug: "electronics", description: "Gadgets and devices", parentId: null, productCount: 3, isActive: true },
  { id: "CAT2", name: "Accessories", slug: "accessories", description: "Phone and laptop accessories", parentId: null, productCount: 2, isActive: true },
  { id: "CAT3", name: "Clothing", slug: "clothing", description: "Apparel", parentId: null, productCount: 0, isActive: true },
];
