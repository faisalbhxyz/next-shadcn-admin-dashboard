# EcomDash (MOASS Admin Dashboard) – Documentation

Complete documentation for **EcomDash** (MOASS Admin Dashboard): setup, structure, API, storefront integration, and deployment.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Tech Stack](#2-tech-stack)
3. [Prerequisites](#3-prerequisites)
4. [Environment Variables](#4-environment-variables)
5. [Setup & Running](#5-setup--running)
6. [Database](#6-database)
7. [Project Structure](#7-project-structure)
8. [App Routes & Pages](#8-app-routes--pages)
9. [Authentication](#9-authentication)
10. [E-commerce Dashboard](#10-e-commerce-dashboard)
11. [API Reference](#11-api-reference)
12. [Storefront Integration](#12-storefront-integration)
13. [Deployment](#13-deployment)
14. [Scripts](#14-scripts)
15. [Related Docs](#15-related-docs)

---

## 1. Overview

**MOASS Admin Dashboard** is an e-commerce **admin dashboard**. It provides:

- **Admin UI** for products, categories, orders, customers, coupons, inventory, shipping, reports, and settings.
- **Public REST API** for a separate **storefront** (customer-facing shop) to list products, apply coupons, place orders, and use auth. Orders created via the API appear in the dashboard.
- **PostgreSQL + Prisma** for data; **cookie-based auth** for dashboard and optional customer login.

**Root URL:** `/` redirects to `/dashboard/ecommerce`. Unauthenticated users are redirected to `/auth/v2/login`.

---

## 2. Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router), TypeScript |
| Styling | Tailwind CSS v4 |
| UI | Shadcn UI, Radix UI, Lucide icons |
| Forms & validation | React Hook Form, Zod |
| State | Zustand, TanStack Query |
| Tables | TanStack Table |
| Database | PostgreSQL, Prisma ORM |
| Auth | Cookie-based sessions (JWT in HTTP-only cookie), bcrypt, jose |
| Tooling | Biome (lint/format), Husky |

---

## 3. Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** or **pnpm**
- **Docker** and **Docker Compose** (for local Postgres)
- **Git**

---

## 4. Environment Variables

Copy `.env.example` to `.env` and set values:

| Variable | Description | Example |
|----------|-------------|---------|
| `POSTGRES_HOST_PORT` | Host port for Postgres (container uses 5432) | `5434` |
| `DATABASE_URL` | Prisma connection string | `postgresql://postgres:postgres@localhost:5434/ecomdash?schema=public` |
| `AUTH_SECRET` | Secret for signing session/JWT; use a strong random string | `change-me` (replace in production) |

**Example `.env`:**

```env
POSTGRES_HOST_PORT=5434
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/ecomdash?schema=public"
AUTH_SECRET="your-secure-random-string"
```

---

## 5. Setup & Running

### One-time setup

```bash
# Clone (if needed)
git clone <repo-url>
cd ecom-dash

# Install dependencies
npm install

# Copy env
cp .env.example .env
# Edit .env: set AUTH_SECRET and optionally POSTGRES_HOST_PORT / DATABASE_URL

# Start Postgres
npm run db:up

# Run migrations
npm run db:migrate

# Seed database (admin user + sample data)
npm run db:seed
```

### Run the app

```bash
npm run dev
```

App: **http://localhost:3000** → redirects to `/dashboard/ecommerce`.  
Default seed user: **admin@ecomdash.com** / **admin123** (change in production).

---

## 6. Database

### Docker (default)

- **Image:** `postgres:16`
- **Container:** `ecomdash-postgres`
- **Host port:** from `POSTGRES_HOST_PORT` (default `5434`)
- **DB name:** `ecomdash`
- **User/Password:** `postgres` / `postgres`

Commands:

```bash
npm run db:up      # Start Postgres
npm run db:down    # Stop and remove volumes
npm run db:reset   # Down + up (fresh container)
npm run db:migrate # Prisma migrate dev
npm run db:seed    # Run seed script
npm run db:studio  # Open Prisma Studio
```

### Schema overview (Prisma)

| Model | Purpose |
|-------|---------|
| **User** | Dashboard (and optional storefront) login |
| **Category** | Product categories (optional parent/child) |
| **Product** | Products (price in smallest unit, images array) |
| **Customer** | Created on first order by email |
| **Order** | Orders with status, discount, coupon |
| **OrderItem** | Line items (productId, name, quantity, price, image) |
| **Coupon** | percentage/fixed, minOrder, maxUses, validity |
| **ShippingZone** | Regions, price, freeAbove |
| **SiteSettings** | siteName, currency, lowStockAlert, paymentGateways |

---

## 7. Project Structure

```
ecom-dash/
├── prisma/
│   ├── schema.prisma    # DB schema
│   ├── seed.ts          # Seed script
│   └── migrations/
├── public/
│   └── uploads/         # Product images
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Root → redirect to dashboard
│   │   ├── (main)/
│   │   │   ├── auth/                   # Login & Register (v1, v2)
│   │   │   │   ├── v1/login, v1/register
│   │   │   │   ├── v2/login, v2/register
│   │   │   │   └── _components/        # login-form, register-form
│   │   │   ├── dashboard/              # Protected dashboard layout
│   │   │   │   ├── _components/        # Sidebar, nav, theme, etc.
│   │   │   │   └── ecommerce/          # E-commerce pages
│   │   │   │       ├── page.tsx        # Overview
│   │   │   │       ├── orders/
│   │   │   │       ├── products/
│   │   │   │       ├── categories/
│   │   │   │       ├── customers/
│   │   │   │       ├── coupons/
│   │   │   │       ├── inventory/
│   │   │   │       ├── shipping/
│   │   │   │       ├── reports/
│   │   │   │       ├── settings/
│   │   │   │       └── calendar/
│   │   │   └── unauthorized/
│   │   └── api/
│   │       ├── auth/                   # login, logout, signup, me
│   │       └── ecommerce/              # products, categories, orders, etc.
│   ├── components/     # Shared UI (shadcn, etc.)
│   ├── lib/            # Utils, preferences
│   ├── navigation/     # Sidebar items
│   ├── server/         # Auth, ecommerce mutations/queries
│   ├── stores/         # Zustand stores
│   └── data/           # Static data (e.g. users for account switcher)
├── docs/
│   ├── DOCUMENTATION.md         # This file
│   ├── PRODUCTS_AND_STOREFRONT.md
│   └── STOREFRONT_FULL_API.md
├── docker-compose.yml
├── .env.example
└── package.json
```

---

## 8. App Routes & Pages

| Route | Description |
|-------|-------------|
| `/` | Redirects to `/dashboard/ecommerce` |
| `/auth/v1/login` | Login (v1 layout) |
| `/auth/v1/register` | Register (v1) |
| `/auth/v2/login` | Login (v2) – default target when not logged in |
| `/auth/v2/register` | Register (v2) |
| `/dashboard` | Redirects to `/dashboard/ecommerce` |
| `/dashboard/ecommerce` | E-commerce overview |
| `/dashboard/ecommerce/orders` | Orders list |
| `/dashboard/ecommerce/orders/[id]` | Order detail |
| `/dashboard/ecommerce/products` | Products CRUD |
| `/dashboard/ecommerce/categories` | Categories CRUD |
| `/dashboard/ecommerce/customers` | Customers list |
| `/dashboard/ecommerce/customers/[id]` | Customer detail |
| `/dashboard/ecommerce/coupons` | Coupons CRUD |
| `/dashboard/ecommerce/inventory` | Inventory view |
| `/dashboard/ecommerce/shipping` | Shipping zones |
| `/dashboard/ecommerce/reports` | Reports |
| `/dashboard/ecommerce/settings` | Site settings |
| `/dashboard/ecommerce/calendar` | Calendar |
| `/unauthorized` | Unauthorized message |

Dashboard layout checks `getCurrentUser()`; if no user, redirects to `/auth/v2/login`.

---

## 9. Authentication

- **Mechanism:** Cookie-based session (JWT stored in HTTP-only cookie).
- **Table:** `User` (id, email, passwordHash, name).
- **Endpoints:**  
  - `POST /api/auth/login` – body: `{ email, password, remember? }`  
  - `POST /api/auth/signup` – body: `{ email, password, name?, remember? }`  
  - `GET /api/auth/me` – current user (requires cookie)  
  - `POST /api/auth/logout` – clear session  
- **Protection:** Dashboard layout uses `getCurrentUser()` and redirects to login if null.
- **Seed:** After `npm run db:seed`, use **admin@ecomdash.com** / **admin123**.

---

## 10. E-commerce Dashboard

Sidebar (E-commerce section):

- **Overview** – `/dashboard/ecommerce`
- **Orders** – list and detail
- **Products** – add/edit/delete, images, category, stock, SKU, active
- **Categories** – hierarchy, image, active
- **Customers** – list and detail (created when order has new email)
- **Coupons** – code, type (percentage/fixed), value, min order, usage, validity
- **Inventory** – stock view
- **Shipping** – shipping zones (regions, price, free above)
- **Reports** – reports view
- **Settings** – site name, currency, low stock alert, payment gateways
- **Calendar** – calendar view

Prices in DB are integers (e.g. cents/paise). Product images stored under `public/uploads/`.

---

## 11. API Reference

### Auth (cookie-based)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login; sets cookie |
| POST | `/api/auth/signup` | Register; sets cookie |
| GET | `/api/auth/me` | Current user (cookie) |
| POST | `/api/auth/logout` | Logout; clears cookie |

### E-commerce (admin / internal)

Used by the dashboard UI. Typically require auth (session).

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/ecommerce/products` | List / create product |
| GET/PATCH/DELETE | `/api/ecommerce/products/[id]` | Get / update / delete product |
| GET/POST | `/api/ecommerce/categories` | List / create category |
| GET/PATCH/DELETE | `/api/ecommerce/categories/[id]` | Get / update / delete category |
| GET/POST | `/api/ecommerce/orders` | List / create order |
| GET/PATCH | `/api/ecommerce/orders/[id]` | Get / update order (e.g. status) |
| GET | `/api/ecommerce/customers` | List customers |
| GET | `/api/ecommerce/customers/[id]` | Get customer |
| GET/POST | `/api/ecommerce/coupons` | List / create coupon |
| GET/PATCH/DELETE | `/api/ecommerce/coupons/[id]` | Get / update / delete coupon |
| POST | `/api/ecommerce/coupons/validate` | Validate coupon (storefront) |
| GET | `/api/ecommerce/shipping-zones` | List shipping zones |
| GET/POST | `/api/ecommerce/shipping-zones/[id]` | Get / update zone (if applicable) |
| GET/PATCH | `/api/ecommerce/settings` | Get / update site settings |
| GET/PATCH | `/api/ecommerce/inventory/[id]` | Inventory (if exposed) |

### Storefront (public)

Suitable for a separate customer-facing app. CORS enabled for public endpoints.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ecommerce/products` | List products (`activeOnly`, `categoryId`, `limit`) |
| GET | `/api/ecommerce/products/[id]` | Single product |
| GET | `/api/ecommerce/categories` | List categories (`activeOnly`) |
| POST | `/api/ecommerce/coupons/validate` | Validate coupon (code + subtotal) |
| POST | `/api/ecommerce/orders` | Create order (customer, items, shippingAddress, couponCode) |
| GET | `/api/ecommerce/shipping-zones` | List shipping zones |

Auth for storefront (optional): same `login` / `signup` / `me` / `logout`; use `credentials: 'include'` if storefront is on another domain and CORS allows credentials.

Detailed request/response shapes: see [STOREFRONT_FULL_API.md](./STOREFRONT_FULL_API.md) and [PRODUCTS_AND_STOREFRONT.md](./PRODUCTS_AND_STOREFRONT.md).

---

## 12. Storefront Integration

**Storefront** = separate customer-facing website that uses this app as backend.

1. **Browse** – GET products and categories.
2. **Cart** – Build from product IDs; use product API for name, price, image.
3. **Coupon** – Before checkout, `POST /api/ecommerce/coupons/validate` with code and subtotal.
4. **Login (optional)** – Use `/api/auth/login` and `/api/auth/me` with cookie (same-origin or `credentials: 'include'`).
5. **Checkout** – `POST /api/ecommerce/orders` with customer, items, shippingAddress, optional couponCode.
6. **Dashboard** – Orders show under **Dashboard → Ecommerce → Orders**.

Base URL for storefront: your app URL (e.g. `https://your-admin.com`).  
Image URLs: if storefront is on another domain, use `{BASE_URL}{product.images[0]}`.  
Price display: `price` and `compareAtPrice` are integers; e.g. `(price / 100).toFixed(2)`.

Full flow and CORS: [STOREFRONT_FULL_API.md](./STOREFRONT_FULL_API.md).

---

## 13. Deployment

### Docker (database only)

Use `docker-compose.yml` for Postgres. In production, set:

- `DATABASE_URL` to your hosted Postgres (e.g. Vercel Postgres, Supabase, RDS).
- `AUTH_SECRET` to a strong random value.

### Next.js (Vercel / Node)

1. Set env vars: `DATABASE_URL`, `AUTH_SECRET` (and optionally `POSTGRES_HOST_PORT` if you run Postgres yourself).
2. Build: `npm run build`.
3. Run migrations against production DB (e.g. `npx prisma migrate deploy`).
4. Optionally run seed once: `npm run db:seed` (or a custom script for production data).
5. Start: `npm start` (or use Vercel’s default).

Ensure `public/uploads` is persisted or use external storage (e.g. S3) and adjust product image URLs accordingly.

---

## 14. Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (Next.js) |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run db:up` | Docker: start Postgres |
| `npm run db:down` | Docker: stop Postgres and remove volumes |
| `npm run db:reset` | Docker: down + up |
| `npm run db:migrate` | Prisma migrate dev |
| `npm run db:seed` | Prisma seed |
| `npm run db:studio` | Open Prisma Studio |
| `npm run lint` | Biome lint |
| `npm run format` | Biome format |
| `npm run check` | Biome check |
| `npm run check:fix` | Biome check --write |

---

## 15. Related Docs

- **[PRODUCTS_AND_STOREFRONT.md](./PRODUCTS_AND_STOREFRONT.md)** – Adding products in admin and using the public product API from a storefront.
- **[STOREFRONT_FULL_API.md](./STOREFRONT_FULL_API.md)** – Full storefront API: products, categories, coupon validate, auth, place order, shipping, CORS.

---

*Last updated: February 2025*
