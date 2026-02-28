# Products & Storefront API Documentation

This document describes how to add products in the admin dashboard and how to show them on a separate customer-facing website using the public API.

**For the full storefront flow (products, categories, coupon apply, customer login, place order, shipping), see [STOREFRONT_FULL_API.md](./STOREFRONT_FULL_API.md).**

---

## 1. Admin: Adding and Managing Products

### User steps

1. Log in and go to `/dashboard/ecommerce`.
2. In the sidebar, click **Products** (`/dashboard/ecommerce/products`).
3. Click **"Add product"** to open the form.
4. Fill in:
   - **Name** (required)
   - **Description**
   - **Price** (number)
   - **Compare at price** (optional, for showing a strikethrough original price)
   - **Category** (select)
   - **Stock**
   - **Low stock threshold**
   - **SKU**
   - **Active** (toggle; inactive products are hidden from the storefront by default)
   - **Images** (multiple files)
5. Click Save. The product is created via `POST /api/ecommerce/products` and appears in the table.

To edit: use the edit action on a row (PATCH). To delete: use the delete action (DELETE).

### API reference (admin / internal)

These endpoints are used by the admin UI. For the customer-facing site, use the **GET** endpoints in section 2.

| Method | Endpoint | Body |
|--------|----------|------|
| POST | `/api/ecommerce/products` | `FormData`: `name`, `description`, `price`, `compareAtPrice?`, `categoryId`, `stock`, `lowStockThreshold`, `sku`, `isActive`, `images` (files) |
| PATCH | `/api/ecommerce/products/[id]` | Same as POST (partial update supported) |
| DELETE | `/api/ecommerce/products/[id]` | — |

### Product object shape

All product responses (admin and storefront) use this shape:

```ts
{
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;           // integer (e.g. cents/paise — divide by 100 for display)
  compareAtPrice?: number;
  categoryId: string;
  categoryName: string;
  stock: number;
  lowStockThreshold: number;
  images: string[];        // URLs e.g. /uploads/...
  sku: string;
  isActive: boolean;
  createdAt: string;       // ISO date
  updatedAt: string;       // ISO date
}
```

---

## 2. Customer-facing site: Public GET API

Use these endpoints from your **separate** storefront app to list and show product details. CORS is enabled for these GET endpoints so they can be called from another origin.

**Base URL:** Your admin app URL (e.g. `https://your-admin.com`).

### List products

**Request**

```
GET {BASE_URL}/api/ecommerce/products
```

**Query parameters (optional)**

| Parameter | Description |
|-----------|-------------|
| `activeOnly` | `true` (default) returns only active products. Use `activeOnly=false` to include inactive (admin-only use cases). |
| `categoryId` | Filter by category ID. |
| `limit` | Max number of products (default 100, max 100). |

**Examples**

- All active products: `GET /api/ecommerce/products`
- By category: `GET /api/ecommerce/products?categoryId=clxxx...`
- Limit 20: `GET /api/ecommerce/products?limit=20`

**Response:** JSON array of product objects (same shape as above).

### Single product by ID

**Request**

```
GET {BASE_URL}/api/ecommerce/products/[id]
```

**Response:** One product object, or `404` with `{ "error": "Product not found" }`.

---

## 3. Example: Fetching from the customer app

Replace `https://your-admin.com` with your actual admin app URL.

```js
// List products (e.g. for storefront listing page)
const res = await fetch('https://your-admin.com/api/ecommerce/products');
const products = await res.json();

// Optional: filter by category and limit
const resFiltered = await fetch(
  'https://your-admin.com/api/ecommerce/products?categoryId=clxxx&limit=20'
);
const productsFiltered = await resFiltered.json();

// Single product (e.g. product detail page)
const productId = 'clxxx...';
const resOne = await fetch(`https://your-admin.com/api/ecommerce/products/${productId}`);
if (resOne.ok) {
  const product = await resOne.json();
}
```

### Displaying price

`price` and `compareAtPrice` are integers (e.g. stored in smallest currency unit). To show a decimal price on the frontend, divide by 100:

```js
const displayPrice = (product.price / 100).toFixed(2);
const displayCompareAt = product.compareAtPrice
  ? (product.compareAtPrice / 100).toFixed(2)
  : null;
```

### Image URLs

`images` is an array of paths like `/uploads/xyz.jpg`. Use your admin app origin when the storefront is on a different domain:

```js
const baseUrl = 'https://your-admin.com';
const fullImageUrl = product.images[0]
  ? `${baseUrl}${product.images[0]}`
  : '/placeholder.svg';
```

---

## 4. CORS

The public **GET** endpoints (`GET /api/ecommerce/products` and `GET /api/ecommerce/products/[id]`) send:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`

So the customer-facing site (even on another domain) can call these without extra CORS setup. To restrict origins, change the `CORS_HEADERS` in:

- `src/app/api/ecommerce/products/route.ts`
- `src/app/api/ecommerce/products/[id]/route.ts`

and set `Access-Control-Allow-Origin` to your storefront origin (e.g. `https://myshop.com`).
