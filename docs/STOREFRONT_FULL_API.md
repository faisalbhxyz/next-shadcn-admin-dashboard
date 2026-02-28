# Storefront Full API Documentation

Complete API reference for building a customer-facing website that connects to this dashboard: **products**, **categories**, **banners**, **coupon apply**, **customer login (auth)**, **place order**, and **shipping**. Orders placed via the API appear in the dashboard.

**Base URL:** Your app URL (e.g. `https://your-admin.com`). Replace in all examples below.

---

## 1. Overview: Storefront flow

1. **Browse:** GET products, categories, and banners (e.g. homepage carousel).
2. **Cart:** Build cart from product IDs and quantities; use product API for name, price, image.
3. **Coupon (optional):** Before checkout, validate coupon with cart subtotal → get discount.
4. **Login (optional):** If you use auth, call login/signup and use cookie for “my account” or saved addresses.
5. **Checkout:** Submit order with customer info, items, shipping address, and optional coupon code.
6. **Dashboard:** The order shows in **Dashboard → Ecommerce → Orders**.

All storefront endpoints that need cross-origin access send **CORS** headers (`Access-Control-Allow-Origin: *` unless you change it).

---

## 2. Products

### List products

```
GET {BASE_URL}/api/ecommerce/products
```

| Query       | Description |
|------------|-------------|
| `activeOnly` | Default `true` (only active). Use `activeOnly=false` for admin use. |
| `categoryId` | Filter by category ID. |
| `limit`      | Max items (default 100, max 100). |

**Response:** Array of product objects.

### Single product

```
GET {BASE_URL}/api/ecommerce/products/[id]
```

**Response:** One product object, or `404` with `{ "error": "Product not found" }`.

### Product object shape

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
  images: string[];
  sku: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

**Price display:** `price` and `compareAtPrice` are integers. Example: `(product.price / 100).toFixed(2)`.

**Image URL (cross-origin):** If storefront is on another domain, prefix with base URL: `{BASE_URL}{product.images[0]}`.

---

## 3. Categories

```
GET {BASE_URL}/api/ecommerce/categories
```

| Query        | Description |
|-------------|-------------|
| `activeOnly` | `true` = only active categories (for storefront). Omit for all. |

**Response:** Array of category objects:

```ts
{
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  parentId: string | null;
  productCount: number;
  isActive: boolean;
}
```

---

## 4. Banners

Banners are used for homepage carousels or promotional slides. Only **active** banners are returned by default.

### List banners

```
GET {BASE_URL}/api/ecommerce/banners
```

| Query        | Description |
|-------------|-------------|
| `activeOnly` | Default `true` (only active banners for storefront). Use `activeOnly=false` for admin/testing to see all. |

**Response:** Array of banner objects, ordered by `sortOrder` ascending, then by `createdAt` descending.

### Single banner

```
GET {BASE_URL}/api/ecommerce/banners/[id]
```

**Response:** One banner object, or `404` with `{ "error": "Banner not found" }`.

### Banner object shape

```ts
{
  id: string;
  title: string;
  image: string;        // path e.g. "/uploads/xyz.webp"
  link?: string;        // optional URL to open on click
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

**Image URL (cross-origin):** Prefix with base URL: `{BASE_URL}{banner.image}`.

**Example (storefront homepage carousel):**

```js
const res = await fetch(`${BASE_URL}/api/ecommerce/banners?activeOnly=true`);
const banners = await res.json();
// Use banners[].image, banners[].link, banners[].title for slides
```

---

## 5. Coupon apply (validate)

Before applying a coupon at checkout, validate it with the **cart subtotal**. Subtotal and discount are in the same unit as product prices (integer).

**Endpoint**

```
POST {BASE_URL}/api/ecommerce/coupons/validate
Content-Type: application/json
```

**Body**

```json
{
  "code": "SAVE10",
  "subtotal": 5000
}
```

| Field     | Type   | Description |
|----------|--------|-------------|
| `code`   | string | Coupon code (case-insensitive). |
| `subtotal` | number | Cart subtotal (integer, same unit as product prices). |

**Response (valid)**

```json
{
  "valid": true,
  "discount": 500,
  "code": "SAVE10"
}
```

**Response (invalid)**

```json
{
  "valid": false,
  "message": "Coupon has expired"
}
```

Possible `message` values: `"Code is required"`, `"Invalid coupon code"`, `"This coupon is not active"`, `"Coupon is not yet valid"`, `"Coupon has expired"`, `"Coupon usage limit reached"`, or minimum order message.

**Checkout total:** `total = Math.max(0, subtotal - discount)`.

**Example**

```js
const res = await fetch(`${BASE_URL}/api/ecommerce/coupons/validate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: 'SAVE10', subtotal: 5000 }),
});
const result = await res.json();
if (result.valid) {
  const total = Math.max(0, 5000 - result.discount);
  // show discount and total
} else {
  // show result.message
}
```

---

## 6. Customer login (Auth)

Auth uses **cookie-based sessions**. The server sets an HTTP-only cookie on login/signup. Use **same origin** or **credentials: 'include'** when calling from another domain (and ensure CORS allows credentials if you add a dedicated storefront auth API).

**Note:** The current auth model is the **User** table (dashboard users). You can use the same endpoints for “customer login” if customers are also users; otherwise treat checkout as guest (customer name/email/phone only) and use **Create order** without login.

### Login

```
POST {BASE_URL}/api/auth/login
Content-Type: application/json
```

**Body**

```json
{
  "email": "user@example.com",
  "password": "secret",
  "remember": true
}
```

- `remember`: optional; if `true`, session lasts longer (e.g. 30 days).

**Response (200):** `{ "user": { "id", "email", "name" } }` and `Set-Cookie` with session.

**Response (401):** `{ "error": "Invalid email or password" }`.

### Signup (register)

```
POST {BASE_URL}/api/auth/signup
Content-Type: application/json
```

**Body**

```json
{
  "email": "user@example.com",
  "password": "min6chars",
  "name": "Display Name",
  "remember": true
}
```

**Response (201):** `{ "user": { "id", "email", "name" } }` and `Set-Cookie`.

**Response (409):** `{ "error": "Email already in use" }`.

### Current user (me)

```
GET {BASE_URL}/api/auth/me
```

Send the auth cookie (same origin or `credentials: 'include'` from storefront).

**Response (200):** `{ "user": { "id", "email", "name" } }` or `{ "user": null }` if not logged in.

### Logout

```
POST {BASE_URL}/api/auth/logout
```

**Response (200):** `{ "ok": true }` and cookie cleared.

---

## 7. Place order (Create order)

Creates an order and (if email is new) a **Customer** record. The order appears in **Dashboard → Ecommerce → Orders**. If a valid coupon is sent, discount is applied and coupon usage is incremented.

**Endpoint**

```
POST {BASE_URL}/api/ecommerce/orders
Content-Type: application/json
```

**Body**

```json
{
  "customer": {
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "+880..."
  },
  "items": [
    {
      "productId": "clxxx...",
      "name": "Product Name",
      "quantity": 2,
      "price": 1999,
      "image": "/uploads/xyz.jpg"
    }
  ],
  "shippingAddress": "Full address, city, country",
  "couponCode": "SAVE10"
}
```

| Field             | Required | Description |
|-------------------|----------|-------------|
| `customer.name`   | Yes      | Full name. |
| `customer.email`  | Yes      | Email (used to find or create customer). |
| `customer.phone`  | No       | Phone. |
| `items`           | Yes      | Non-empty array. |
| `items[].productId` | Yes    | Product ID. |
| `items[].name`    | Yes      | Product name (for order display). |
| `items[].quantity`| Yes      | Integer. |
| `items[].price`   | Yes      | Unit price (integer, same unit as products). |
| `items[].image`   | No       | Image path. |
| `shippingAddress` | Yes      | Full shipping address. |
| `couponCode`      | No       | If valid (see Coupon validate), discount is applied. |

**Response (201):** Order object:

```ts
{
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: { productId: string; name: string; quantity: number; price: number; image?: string }[];
  total: number;
  discount?: number;
  couponCode?: string;
  status: "pending";
  createdAt: string;
  updatedAt: string;
  shippingAddress: string;
}
```

**Response (400):** `{ "error": "Invalid body: ..." }`.

**Example**

```js
const orderPayload = {
  customer: { name: 'John', email: 'john@example.com', phone: '+880...' },
  items: cartItems.map((item) => ({
    productId: item.productId,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    image: item.image,
  })),
  shippingAddress: form.shippingAddress,
  couponCode: appliedCouponCode || undefined,
};
const res = await fetch(`${BASE_URL}/api/ecommerce/orders`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(orderPayload),
});
const order = await res.json();
```

---

## 8. Shipping zones

To show shipping options or calculate shipping on the storefront:

```
GET {BASE_URL}/api/ecommerce/shipping-zones
```

**Response:** Array of shipping zone objects:

```ts
{
  id: string;
  name: string;
  regions: string[];
  price: number;
  freeAbove?: number;
}
```

Use `regions` to match customer location; `price` is the shipping cost (integer). If `freeAbove` is set, you can show “Free shipping above X”.

---

## 9. Quick reference: Storefront endpoints

| Purpose        | Method | Endpoint |
|----------------|--------|----------|
| List products  | GET    | `/api/ecommerce/products` |
| Single product | GET    | `/api/ecommerce/products/[id]` |
| List categories| GET    | `/api/ecommerce/categories?activeOnly=true` |
| List banners   | GET    | `/api/ecommerce/banners?activeOnly=true` |
| Single banner  | GET    | `/api/ecommerce/banners/[id]` |
| Validate coupon| POST   | `/api/ecommerce/coupons/validate` |
| Login          | POST   | `/api/auth/login` |
| Signup         | POST   | `/api/auth/signup` |
| Current user   | GET    | `/api/auth/me` |
| Logout         | POST   | `/api/auth/logout` |
| Create order   | POST   | `/api/ecommerce/orders` |
| Shipping zones | GET    | `/api/ecommerce/shipping-zones` |

---

## 10. CORS

Public storefront endpoints (products, categories, banners, coupons/validate, orders, shipping-zones) send:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers` as needed

Auth endpoints use cookies; for cross-origin login you must use `credentials: 'include'` and may need to restrict `Access-Control-Allow-Origin` to your storefront origin and set `Access-Control-Allow-Credentials: true` (not `*`). If storefront and API are on the same domain, no change is needed.

---

## 11. Admin: How data is managed

- **Products / Categories / Banners / Coupons:** Dashboard → Ecommerce → Products, Categories, Banners, Coupons.
- **Orders:** Dashboard → Ecommerce → Orders. All orders created via `POST /api/ecommerce/orders` appear here.
- **Customers:** Created automatically when an order is placed with a new email; view under Dashboard → Ecommerce → Customers.

For detailed steps on adding products and the product API, see [PRODUCTS_AND_STOREFRONT.md](./PRODUCTS_AND_STOREFRONT.md).
