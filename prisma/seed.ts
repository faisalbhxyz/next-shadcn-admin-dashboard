import * as bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.sectionPinnedProduct.deleteMany();
  await prisma.homepageSection.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.shippingZone.deleteMany();
  await prisma.siteSettings.deleteMany();
  await prisma.user.deleteMany();

  const defaultPassword = "admin123";
  await prisma.user.create({
    data: {
      email: "admin@ecomdash.com",
      passwordHash: bcrypt.hashSync(defaultPassword, 12),
      name: "Admin",
    },
  });

  await prisma.category.createMany({
    data: [
      {
        id: "CAT1",
        name: "Electronics",
        slug: "electronics",
        description: "Gadgets and devices",
        parentId: null,
        isActive: true,
      },
      {
        id: "CAT2",
        name: "Accessories",
        slug: "accessories",
        description: "Phone and laptop accessories",
        parentId: null,
        isActive: true,
      },
      {
        id: "CAT3",
        name: "Clothing",
        slug: "clothing",
        description: "Apparel",
        parentId: null,
        isActive: true,
      },
    ],
  });

  await prisma.customer.createMany({
    data: [
      {
        id: "C1",
        name: "Rahim Ahmed",
        email: "rahim@example.com",
        phone: "+880 1712345678",
        createdAt: new Date("2024-06-01T00:00:00Z"),
      },
      {
        id: "C2",
        name: "Karim Hossain",
        email: "karim@example.com",
        phone: "+880 1812345678",
        createdAt: new Date("2025-01-15T00:00:00Z"),
      },
      {
        id: "C3",
        name: "Fatima Khan",
        email: "fatima@example.com",
        phone: "+880 1912345678",
        createdAt: new Date("2025-02-10T00:00:00Z"),
      },
      {
        id: "C4",
        name: "Ayesha Rahman",
        email: "ayesha@example.com",
        phone: "+880 1612345678",
        createdAt: new Date("2025-02-20T00:00:00Z"),
      },
    ],
  });

  await prisma.product.createMany({
    data: [
      {
        id: "P1",
        name: "Wireless Headphones",
        slug: "wireless-headphones",
        description: "Premium noise-cancelling wireless headphones.",
        price: 2999,
        compareAtPrice: 3499,
        categoryId: "CAT1",
        stock: 45,
        lowStockThreshold: 10,
        images: ["/placeholder.svg"],
        sku: "WH-001",
        isActive: true,
        createdAt: new Date("2025-01-01T00:00:00Z"),
        updatedAt: new Date("2025-02-20T00:00:00Z"),
      },
      {
        id: "P2",
        name: "USB-C Cable",
        slug: "usb-c-cable",
        description: "Fast charging USB-C cable, 2m.",
        price: 299,
        categoryId: "CAT1",
        stock: 200,
        lowStockThreshold: 20,
        images: ["/placeholder.svg"],
        sku: "UC-002",
        isActive: true,
        createdAt: new Date("2025-01-02T00:00:00Z"),
        updatedAt: new Date("2025-02-15T00:00:00Z"),
      },
      {
        id: "P3",
        name: "Laptop Stand",
        slug: "laptop-stand",
        description: "Ergonomic aluminum laptop stand.",
        price: 2499,
        categoryId: "CAT2",
        stock: 8,
        lowStockThreshold: 5,
        images: ["/placeholder.svg"],
        sku: "LS-003",
        isActive: true,
        createdAt: new Date("2025-01-05T00:00:00Z"),
        updatedAt: new Date("2025-02-22T00:00:00Z"),
      },
      {
        id: "P4",
        name: "Phone Case",
        slug: "phone-case",
        description: "Protective silicone phone case.",
        price: 499,
        categoryId: "CAT2",
        stock: 150,
        lowStockThreshold: 25,
        images: ["/placeholder.svg"],
        sku: "PC-004",
        isActive: true,
        createdAt: new Date("2025-01-10T00:00:00Z"),
        updatedAt: new Date("2025-02-18T00:00:00Z"),
      },
      {
        id: "P5",
        name: "Smart Watch",
        slug: "smart-watch",
        description: "Fitness tracking smartwatch with GPS.",
        price: 5999,
        compareAtPrice: 6999,
        categoryId: "CAT1",
        stock: 3,
        lowStockThreshold: 5,
        images: ["/placeholder.svg"],
        sku: "SW-005",
        isActive: true,
        createdAt: new Date("2025-01-15T00:00:00Z"),
        updatedAt: new Date("2025-02-26T00:00:00Z"),
      },
    ],
  });

  await prisma.coupon.createMany({
    data: [
      {
        id: "CP1",
        code: "SAVE10",
        type: "percentage",
        value: 10,
        minOrder: 1000,
        maxUses: 100,
        usedCount: 45,
        validFrom: new Date("2025-01-01T00:00:00Z"),
        validTo: new Date("2025-12-31T23:59:59Z"),
        isActive: true,
      },
      {
        id: "CP2",
        code: "FLAT500",
        type: "fixed",
        value: 500,
        minOrder: 2000,
        maxUses: 50,
        usedCount: 12,
        validFrom: new Date("2025-02-01T00:00:00Z"),
        validTo: new Date("2025-03-31T23:59:59Z"),
        isActive: true,
      },
      {
        id: "CP3",
        code: "WELCOME20",
        type: "percentage",
        value: 20,
        maxUses: 200,
        usedCount: 89,
        validFrom: new Date("2025-01-01T00:00:00Z"),
        validTo: new Date("2025-06-30T23:59:59Z"),
        isActive: false,
      },
    ],
  });

  await prisma.shippingZone.createMany({
    data: [
      {
        id: "Z1",
        name: "Dhaka Metro",
        regions: ["Dhaka", "Gazipur", "Narayanganj"],
        price: 80,
        freeAbove: 1500,
      },
      {
        id: "Z2",
        name: "Other Divisions",
        regions: ["Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"],
        price: 150,
        freeAbove: 3000,
      },
      {
        id: "Z3",
        name: "Remote Areas",
        regions: ["Remote"],
        price: 250,
        freeAbove: 5000,
      },
    ],
  });

  await prisma.siteSettings.create({
    data: {
      id: 1,
      siteName: "MOASS Store",
      currency: "BDT",
      lowStockAlertThreshold: 10,
      paymentGateways: [
        { id: "cod", name: "Cash on Delivery", enabled: true },
        { id: "bkash", name: "bKash", enabled: true },
        { id: "nagad", name: "Nagad", enabled: true },
        { id: "card", name: "Card / Bank", enabled: false },
      ],
    },
  });

  await prisma.homepageSection.createMany({
    data: [
      { sectionKey: "new_arrivals", title: "New Arrivals", icon: "sparkles", mode: "auto", displayOrder: 0, maxItems: 8, autoDays: 30, autoCategory: "all" },
      { sectionKey: "best_selling", title: "Best Selling", icon: "trending-up", mode: "auto", displayOrder: 1, maxItems: 8, autoDays: 30, autoCategory: "all" },
      { sectionKey: "featured", title: "Featured Products", icon: "star", mode: "manual", displayOrder: 2, maxItems: 8, autoDays: 30, autoCategory: "all" },
    ],
  });

  const orders = [
    {
      id: "ORD-1001",
      customerId: "C1",
      status: "delivered" as const,
      total: 6385,
      discount: 500,
      couponCode: "SAVE10",
      createdAt: "2025-02-20T10:00:00Z",
      updatedAt: "2025-02-24T14:00:00Z",
      shippingAddress: "Dhaka, Bangladesh",
      items: [
        { productId: "P1", name: "Wireless Headphones", quantity: 2, price: 2999 },
        { productId: "P2", name: "USB-C Cable", quantity: 3, price: 299 },
      ],
    },
    {
      id: "ORD-1002",
      customerId: "C2",
      status: "shipped" as const,
      total: 2499,
      createdAt: "2025-02-22T09:30:00Z",
      updatedAt: "2025-02-26T11:00:00Z",
      shippingAddress: "Chittagong, Bangladesh",
      items: [{ productId: "P3", name: "Laptop Stand", quantity: 1, price: 2499 }],
    },
    {
      id: "ORD-1003",
      customerId: "C3",
      status: "processing" as const,
      total: 3997,
      createdAt: "2025-02-25T14:00:00Z",
      updatedAt: "2025-02-25T14:00:00Z",
      shippingAddress: "Sylhet, Bangladesh",
      items: [
        { productId: "P1", name: "Wireless Headphones", quantity: 1, price: 2999 },
        { productId: "P4", name: "Phone Case", quantity: 2, price: 499 },
      ],
    },
    {
      id: "ORD-1004",
      customerId: "C1",
      status: "pending" as const,
      total: 5999,
      createdAt: "2025-02-26T08:00:00Z",
      updatedAt: "2025-02-26T08:00:00Z",
      shippingAddress: "Dhaka, Bangladesh",
      items: [{ productId: "P5", name: "Smart Watch", quantity: 1, price: 5999 }],
    },
    {
      id: "ORD-1005",
      customerId: "C4",
      status: "pending" as const,
      total: 1994,
      createdAt: "2025-02-27T11:00:00Z",
      updatedAt: "2025-02-27T11:00:00Z",
      shippingAddress: "Rajshahi, Bangladesh",
      items: [
        { productId: "P2", name: "USB-C Cable", quantity: 5, price: 299 },
        { productId: "P4", name: "Phone Case", quantity: 1, price: 499 },
      ],
    },
  ];

  for (const o of orders) {
    await prisma.order.create({
      data: {
        id: o.id,
        orderNumber: o.id,
        customerId: o.customerId,
        status: o.status,
        total: o.total,
        discount: o.discount,
        couponCode: o.couponCode,
        shippingAddress: o.shippingAddress,
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt),
        items: {
          create: o.items.map((i) => ({
            productId: i.productId,
            name: i.name,
            quantity: i.quantity,
            price: i.price,
          })),
        },
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

