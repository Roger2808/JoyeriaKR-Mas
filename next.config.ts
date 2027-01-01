import type { NextConfig } from "next";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// Folders are named in English; visitors see Spanish URLs.
const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ||
      (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  },
  async rewrites() {
    return [
      { source: "/producto/:slug", destination: "/products/:slug" },
      { source: "/admin/punto-de-venta", destination: "/admin/pos" },
      { source: "/admin/productos", destination: "/admin/products" },
      { source: "/admin/categorias", destination: "/admin/categories" },
      { source: "/admin/ventas", destination: "/admin/sales" },
      { source: "/admin/finanzas", destination: "/admin/finance" },
    ];
  },
};

export default nextConfig;
