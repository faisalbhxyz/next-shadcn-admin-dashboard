# EcomDash — MOASS Admin Dashboard

E-commerce admin dashboard: products, orders, customers, coupons, inventory, shipping, reports, and storefront API. Built with Next.js, TypeScript, Shadcn UI, and PostgreSQL.

## Features

- **Dashboard**: Overview, products, categories, orders, customers, coupons, inventory, shipping, reports, settings
- **Auth**: Login, register, cookie-based sessions
- **Storefront API**: REST API for a separate customer-facing shop (products, cart, orders, coupons)
- **Database**: PostgreSQL + Prisma; Docker Compose for local dev
- **UI**: Responsive, light/dark theme, Shadcn UI, Tailwind CSS v4

## Tech Stack

- **App**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Shadcn UI
- **Forms & data**: React Hook Form, Zod, TanStack Query, TanStack Table
- **Database**: PostgreSQL, Prisma
- **Tooling**: Biome, Husky

## Quick Start

1. **Env**: Copy `.env.example` to `.env` and set `DATABASE_URL`, `AUTH_SECRET`, and optional `POSTGRES_HOST_PORT` (default `5434`).

2. **Database** (with Docker):
   ```bash
   npm run db:up
   npm run db:migrate
   npm run db:seed
   ```

3. **Run**:
   ```bash
   npm install
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:up` | Start Postgres (Docker) |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed database |
| `npm run check:fix` | Lint & format (Biome) |

## Docs

- [Full documentation](docs/DOCUMENTATION.md) — setup, API, storefront, deployment.
- [Products & storefront](docs/PRODUCTS_AND_STOREFRONT.md), [Storefront API](docs/STOREFRONT_FULL_API.md).
