import path from "node:path";
import { fileURLToPath } from "node:url";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
export default function nextConfig(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    outputFileTracingRoot: path.join(__dirname),
    ...(isDev && {
      turbopack: {
        root: __dirname,
      },
    }),
    // Disabled to avoid dev-server compile hangs in some setups.
    reactCompiler: false,
    compiler: {
      removeConsole: process.env.NODE_ENV === "production",
    },
    async redirects() {
      return [
        { source: "/dashboard", destination: "/", permanent: false },
        { source: "/dashboard/ecommerce", destination: "/", permanent: false },
        { source: "/dashboard/ecommerce/orders", destination: "/orders", permanent: false },
        { source: "/dashboard/ecommerce/orders/:path*", destination: "/orders/:path*", permanent: false },
        { source: "/dashboard/ecommerce/products", destination: "/products", permanent: false },
        { source: "/dashboard/ecommerce/products/:path*", destination: "/products/:path*", permanent: false },
        { source: "/dashboard/ecommerce/categories", destination: "/categories", permanent: false },
        { source: "/dashboard/ecommerce/banners", destination: "/banners", permanent: false },
        { source: "/dashboard/ecommerce/customers", destination: "/customers", permanent: false },
        { source: "/dashboard/ecommerce/customers/:path*", destination: "/customers/:path*", permanent: false },
        { source: "/dashboard/ecommerce/coupons", destination: "/coupons", permanent: false },
        { source: "/dashboard/ecommerce/inventory", destination: "/inventory", permanent: false },
        { source: "/dashboard/ecommerce/shipping", destination: "/shipping", permanent: false },
        { source: "/dashboard/ecommerce/reports", destination: "/reports", permanent: false },
        { source: "/dashboard/ecommerce/settings", destination: "/settings", permanent: false },
        { source: "/dashboard/ecommerce/calendar", destination: "/calendar", permanent: false },
        { source: "/dashboard/account", destination: "/account", permanent: false },
      ];
    },
  };
}
