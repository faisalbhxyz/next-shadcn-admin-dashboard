import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "MOASS Admin Dashboard",
  version: packageJson.version,
  copyright: `© ${currentYear} MOASS Admin Dashboard.`,
  meta: {
    title: "MOASS Admin Dashboard",
    description:
      "MOASS Admin Dashboard – e-commerce admin built with Next.js, Tailwind CSS, and shadcn/ui. Manage products, orders, customers, and more.",
  },
};
